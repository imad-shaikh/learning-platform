import { describe, expect, it } from 'vitest'
import { createSimulation, runSimulation, stepSimulation, type SimulationConfig } from '@/features/simulations/load-balancing/engine/simulation'

const config = (overrides: Partial<SimulationConfig> = {}): SimulationConfig => ({
  arrivalRatePerSecond: 30,
  routingStrategy: 'round-robin',
  servers: [
    { id: 'a', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 2 },
    { id: 'b', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 2 },
    { id: 'c', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 2 },
  ],
  ...overrides,
})

describe('load-balancing simulation', () => {
  it('routes round robin traffic predictably', () => {
    const state = stepSimulation(createSimulation(config()), 100)
    expect(state.servers.map((server) => server.active[0]?.id)).toEqual([0, 1, 2])
  })

  it('keeps the configured round robin order when full servers are skipped', () => {
    const settings = config()
    const round = stepSimulation(createSimulation({
      ...settings,
      servers: settings.servers.map((server) => ({ ...server, queueCapacity: 0 })),
    }), 100)
    expect(round.servers.map(({ active }) => active[0]?.id)).toEqual([0, 1, 2])
  })

  it('counts all arrivals at a fractional boundary and honors the requested duration', () => {
    expect(runSimulation(config({ arrivalRatePerSecond: 12 }), 500).metrics.generated).toBe(6)
    expect(runSimulation(config({ arrivalRatePerSecond: 1 }), 1000).metrics.generated).toBe(1)
    const partial = runSimulation(config({ arrivalRatePerSecond: 4 }), 250)
    expect(partial.timeMs).toBe(250)
    expect(partial.metrics.generated).toBe(1)
  })

  it('routes weighted round robin traffic according to relative weights', () => {
    const state = stepSimulation(createSimulation(config({
      arrivalRatePerSecond: 3,
      routingStrategy: 'weighted-round-robin',
      servers: [
        { id: 'a', weight: 2, serviceTimeMs: 1000, maxConcurrency: 5, queueCapacity: 5 },
        { id: 'b', weight: 1, serviceTimeMs: 1000, maxConcurrency: 5, queueCapacity: 5 },
      ],
    })), 1000)
    expect(state.servers.map((server) => server.active.map((request) => request.id))).toEqual([[0, 2], [1]])
  })

  it('uses least connections with a stable tie break', () => {
    const state = stepSimulation(createSimulation(config({
      arrivalRatePerSecond: 20,
      routingStrategy: 'least-connections',
    })), 100)
    expect(state.servers.map((server) => server.active.length)).toEqual([1, 1, 0])
  })

  it('conserves every generated request across outcomes', () => {
    const state = runSimulation(config({ arrivalRatePerSecond: 18 }), 2000, 100)
    const accountedFor = state.metrics.completed + state.metrics.dropped + state.metrics.queued + state.metrics.inFlight
    expect(accountedFor).toBe(state.metrics.generated)
  })

  it('drops excess work when capacity and queues are exhausted', () => {
    const state = stepSimulation(createSimulation(config({
      arrivalRatePerSecond: 20,
      servers: [{ id: 'a', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 0 }],
    })), 100)
    expect(state.metrics.generated).toBe(2)
    expect(state.metrics.inFlight).toBe(1)
    expect(state.metrics.dropped).toBe(1)
  })

  it('does not admit queued work to a server with no active slots', () => {
    const state = stepSimulation(createSimulation(config({
      servers: [{ id: 'a', weight: 1, serviceTimeMs: 1000, maxConcurrency: 0, queueCapacity: 5 }],
    })), 100)
    expect(state.metrics).toMatchObject({ generated: 3, dropped: 3, queued: 0, averageUtilization: 0 })
  })

  it('removes a failed server, requeues its work, and accepts recovery', () => {
    const simulation = createSimulation(config({
      arrivalRatePerSecond: 10,
      servers: [
        { id: 'a', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 2, failureWindows: [{ fromMs: 200, toMs: 400 }] },
        { id: 'b', weight: 1, serviceTimeMs: 1000, maxConcurrency: 1, queueCapacity: 2 },
      ],
    }))
    const active = stepSimulation(simulation, 100)
    expect(active.servers[0].active).toHaveLength(1)
    const failed = stepSimulation(active, 100)
    expect(failed.servers[0].status).toBe('failed')
    expect(failed.servers[0].active).toHaveLength(0)
    expect(failed.servers[1].active.length + failed.servers[1].queue.length).toBeGreaterThan(0)
    const recovered = stepSimulation(failed, 200)
    expect(recovered.servers[0].status).toBe('healthy')
  })

  it('is deterministic for the same configuration and duration', () => {
    const first = runSimulation(config({ routingStrategy: 'weighted-round-robin' }), 2000, 100)
    const second = runSimulation(config({ routingStrategy: 'weighted-round-robin' }), 2000, 100)
    expect(second).toEqual(first)
  })
})
