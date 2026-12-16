import { expect, test } from 'vitest'
import { cachePolicies } from '@/features/simulations/caching/engine/cache'
import { compareCachePolicies, createExperiment, maxCacheOperations, planCacheOperation, strategies, type Strategy } from '@/features/simulations/caching/engine/experiment'

const sequence = ['A','B','A','C','B'] as const
// Hand-traced with capacity two: A's repeat changes recency, not insertion order.
const expected = { FIFO: [2,1], LRU: [1,2], LFU: [1,2], Random: [2,1] }

for (const strategy of Object.keys(strategies) as Strategy[]) for (const policy of cachePolicies) {
  test(`${strategy} · ${policy} preserves modeled state and replays the completed workload`, () => {
    let state = createExperiment({ strategy, policy, capacity: 2 })
    for (const key of sequence) {
      const snapshot = structuredClone(state)
      const operation = planCacheOperation(state, key)!
      expect(state).toEqual(snapshot)
      expect(operation).toEqual(planCacheOperation(state, key))
      expect(operation.frames.every((frame) => frame.entries.length <= 2)).toBe(true)
      state = operation.after
    }
    const { hits, evictions, requests } = state.cache.metrics
    expect([hits, evictions, requests]).toEqual([...expected[policy], 5])
    const snapshot = structuredClone(state)
    expect(compareCachePolicies(state).map(({ policy, hits, evictions }) => [policy, hits, evictions]))
      .toEqual(cachePolicies.map((policy) => [policy, ...expected[policy]]))
    expect(state).toEqual(snapshot)
    expect(state.database.A).toBe(strategy === 'write' || strategy === 'behind' ? 30 : 20)
  })
}
test('keeps acknowledgement and database ownership distinct across modes', () => {
  const trace = (strategy: Strategy) => planCacheOperation(createExperiment({ strategy, policy: 'LRU', capacity: 2 }), 'A')!.frames
  expect(trace('aside').some(({ wire }) => wire === 'appDb')).toBe(true)
  expect(trace('through').some(({ wire }) => wire === 'appDb')).toBe(false)
  expect(trace('through').some(({ wire }) => wire === 'cacheDb')).toBe(true)
  expect(trace('write').find(({ acknowledged }) => acknowledged)?.database.A).toBe(25)
  expect(trace('behind').find(({ acknowledged }) => acknowledged)).toMatchObject({ database: { A: 20 }, pending: true })
  expect(trace('behind').at(-1)).toMatchObject({ database: { A: 25 }, pending: false })
})
test('caps completed workloads at 60 operations even without UI controls', () => {
  let state = createExperiment({ strategy: 'behind', policy: 'Random', capacity: 1 })
  for (let i = 0; i < maxCacheOperations; i++) state = planCacheOperation(state, 'A')!.after
  expect(state.database.A).toBe(320)
  expect(planCacheOperation(state, 'A')).toBeNull()
})
