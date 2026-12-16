export type RoutingStrategy = 'round-robin' | 'weighted-round-robin' | 'least-connections'

export interface FailureWindow {
  fromMs: number
  toMs: number
}

export interface ServerConfig {
  id: string
  weight: number
  serviceTimeMs: number
  maxConcurrency: number
  queueCapacity: number
  failureWindows?: FailureWindow[]
}

export interface SimulationConfig {
  arrivalRatePerSecond: number
  routingStrategy: RoutingStrategy
  servers: ServerConfig[]
}

export interface Request {
  id: number
  createdAtMs: number
  startedAtMs: number | null
  completedAtMs: number | null
  serverId: string | null
  remainingMs: number
}

export interface ServerState {
  config: ServerConfig
  status: 'healthy' | 'failed'
  active: Request[]
  queue: Request[]
}

export interface SimulationMetrics {
  generated: number
  completed: number
  dropped: number
  queued: number
  inFlight: number
  throughputPerSecond: number
  averageLatencyMs: number
  averageUtilization: number
  utilizationByServer: Record<string, number>
}

export interface SimulationState {
  config: SimulationConfig
  timeMs: number
  nextRequestId: number
  arrivalRemainder: number
  roundRobinCursor: number
  weightedCurrent: Record<string, number>
  pending: Request[]
  servers: ServerState[]
  completed: Request[]
  dropped: Request[]
  metrics: SimulationMetrics
}

const clampPositiveInteger = (value: number, fallback: number) =>
  Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback

const isFailedAt = (server: ServerConfig, timeMs: number) =>
  server.failureWindows?.some((window) => timeMs >= window.fromMs && timeMs < window.toMs) ?? false

const cloneRequest = (request: Request): Request => ({ ...request })

const cloneServer = (server: ServerState): ServerState => ({
  config: { ...server.config, failureWindows: server.config.failureWindows?.map((window) => ({ ...window })) },
  status: server.status,
  active: server.active.map(cloneRequest),
  queue: server.queue.map(cloneRequest),
})

const totalConnections = (server: ServerState) => server.active.length

const hasCapacity = (server: ServerState) =>
  server.config.maxConcurrency > 0 &&
  (server.active.length < server.config.maxConcurrency || server.queue.length < server.config.queueCapacity)

const isEligible = (server: ServerState) => server.status === 'healthy' && hasCapacity(server)

const chooseRoundRobin = (servers: ServerState[], cursor: number) => {
  for (let offset = 0; offset < servers.length; offset += 1) {
    const index = (cursor + offset) % servers.length
    if (isEligible(servers[index])) return { server: servers[index], cursor: (index + 1) % servers.length }
  }
  return { server: null, cursor }
}

const chooseWeightedRoundRobin = (
  servers: ServerState[],
  current: Record<string, number>,
) => {
  if (servers.length === 0) return { server: null, current }

  const nextCurrent = { ...current }
  const totalWeight = servers.reduce((sum, server) => sum + Math.max(1, server.config.weight), 0)
  let selected = servers[0]
  let selectedWeight = Number.NEGATIVE_INFINITY

  for (const server of servers) {
    const weight = (nextCurrent[server.config.id] ?? 0) + Math.max(1, server.config.weight)
    nextCurrent[server.config.id] = weight
    if (weight > selectedWeight) {
      selected = server
      selectedWeight = weight
    }
  }

  nextCurrent[selected.config.id] = selectedWeight - totalWeight
  return { server: selected, current: nextCurrent }
}

const chooseServer = (state: Omit<SimulationState, 'metrics'>) => {
  if (state.config.routingStrategy === 'round-robin') {
    const result = chooseRoundRobin(state.servers, state.roundRobinCursor)
    return { server: result.server, state: { ...state, roundRobinCursor: result.cursor } }
  }

  const candidates = state.servers.filter(isEligible)

  if (state.config.routingStrategy === 'least-connections') {
    const server = candidates.reduce<ServerState | null>((best, candidate) => {
      if (!best || totalConnections(candidate) < totalConnections(best)) return candidate
      return best
    }, null)
    return { server, state }
  }

  const result = chooseWeightedRoundRobin(candidates, state.weightedCurrent)
  return { server: result.server, state: { ...state, weightedCurrent: result.current } }
}

const startOrQueue = (server: ServerState, request: Request, timeMs: number) => {
  if (server.active.length < server.config.maxConcurrency) {
    server.active.push({ ...request, startedAtMs: request.startedAtMs ?? timeMs, serverId: server.config.id, remainingMs: server.config.serviceTimeMs })
    return true
  }

  if (server.queue.length < server.config.queueCapacity) {
    server.queue.push({ ...request, serverId: server.config.id })
    return true
  }

  return false
}

const calculateMetrics = (state: Omit<SimulationState, 'metrics'>): SimulationMetrics => {
  const active = state.servers.reduce((sum, server) => sum + server.active.length, 0)
  const queued = state.pending.length + state.servers.reduce((sum, server) => sum + server.queue.length, 0)
  const totalTimeSeconds = state.timeMs / 1000
  const utilizationByServer = Object.fromEntries(
    state.servers.map((server) => [
      server.config.id,
      server.config.maxConcurrency === 0 ? 0 : server.active.length / server.config.maxConcurrency,
    ]),
  )
  const latencyTotal = state.completed.reduce(
    (sum, request) => sum + ((request.completedAtMs ?? state.timeMs) - request.createdAtMs),
    0,
  )

  return {
    generated: state.nextRequestId,
    completed: state.completed.length,
    dropped: state.dropped.length,
    queued,
    inFlight: active,
    throughputPerSecond: totalTimeSeconds === 0 ? 0 : state.completed.length / totalTimeSeconds,
    averageLatencyMs: state.completed.length === 0 ? 0 : latencyTotal / state.completed.length,
    averageUtilization: state.servers.length === 0 ? 0 : Object.values(utilizationByServer).reduce((sum, value) => sum + value, 0) / state.servers.length,
    utilizationByServer,
  }
}

export const createSimulation = (config: SimulationConfig): SimulationState => {
  const servers = config.servers.map((server) => ({
    config: { ...server },
    status: isFailedAt(server, 0) ? 'failed' as const : 'healthy' as const,
    active: [],
    queue: [],
  }))
  const baseState: Omit<SimulationState, 'metrics'> = {
    config,
    timeMs: 0,
    nextRequestId: 0,
    arrivalRemainder: 0,
    roundRobinCursor: 0,
    weightedCurrent: Object.fromEntries(servers.map((server) => [server.config.id, 0])),
    pending: [],
    servers,
    completed: [],
    dropped: [],
  }
  return { ...baseState, metrics: calculateMetrics(baseState) }
}

export const stepSimulation = (previous: SimulationState, elapsedMs: number): SimulationState => {
  const durationMs = clampPositiveInteger(elapsedMs, 0)
  const timeMs = previous.timeMs + durationMs
  const state: Omit<SimulationState, 'metrics'> = {
    ...previous,
    pending: previous.pending.map(cloneRequest),
    servers: previous.servers.map(cloneServer),
    completed: previous.completed.map(cloneRequest),
    dropped: previous.dropped.map(cloneRequest),
  }

  for (const server of state.servers) {
    const wasHealthy = server.status === 'healthy'
    const healthy = !isFailedAt(server.config, timeMs)
    server.status = healthy ? 'healthy' : 'failed'

    if (wasHealthy && !healthy) {
      state.pending.push(...server.active.map(cloneRequest), ...server.queue.map(cloneRequest))
      server.active = []
      server.queue = []
      continue
    }

    if (!healthy) continue

    const stillActive: Request[] = []
    for (const request of server.active) {
      const remainingMs = request.remainingMs - durationMs
      if (remainingMs <= 0) {
        state.completed.push({ ...request, remainingMs: 0, completedAtMs: timeMs })
      } else {
        stillActive.push({ ...request, remainingMs })
      }
    }
    server.active = stillActive

    while (server.active.length < server.config.maxConcurrency && server.queue.length > 0) {
      const request = server.queue.shift()!
      server.active.push({ ...request, startedAtMs: request.startedAtMs ?? timeMs, remainingMs: server.config.serviceTimeMs })
    }
  }

  const rate = previous.config.arrivalRatePerSecond
  const arrivalsToDate = Number.isFinite(rate) ? (Math.max(0, rate) * timeMs) / 1000 : 0
  const wholeArrivals = Math.floor(arrivalsToDate)
  state.arrivalRemainder = arrivalsToDate - wholeArrivals
  const arrivals = wholeArrivals - previous.nextRequestId

  for (let index = 0; index < arrivals; index += 1) {
    state.pending.push({ id: state.nextRequestId, createdAtMs: timeMs, startedAtMs: null, completedAtMs: null, serverId: null, remainingMs: 0 })
    state.nextRequestId += 1
  }

  const pending = state.pending
  state.pending = []
  for (const request of pending) {
    const chosen = chooseServer(state)
    Object.assign(state, chosen.state)
    if (!chosen.server || !startOrQueue(chosen.server, request, timeMs)) {
      state.dropped.push({ ...request })
    }
  }

  return { ...state, timeMs, metrics: calculateMetrics({ ...state, timeMs }) }
}

export const runSimulation = (config: SimulationConfig, durationMs: number, stepMs = 100) => {
  let state = createSimulation(config)
  const duration = clampPositiveInteger(durationMs, 0)
  const step = Math.max(1, clampPositiveInteger(stepMs, 100))
  while (state.timeMs < duration) {
    state = stepSimulation(state, Math.min(step, duration - state.timeMs))
  }
  return state
}
