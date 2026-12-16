import { describe, expect, it } from 'vitest'
import { createCache, requestCache, resetCache } from '@/features/simulations/caching/engine/cache'

const cache = (capacity = 2) => createCache({ capacity, cacheLatencyMs: 5, databaseLatencyMs: 80, items: ['a', 'b', 'c'] })

describe('caching engine', () => {
  it('records a miss, populates the cache, then serves a hit', () => {
    const populated = requestCache(cache(), 'a')
    const hit = requestCache(populated, 'a')

    expect(populated.lastAccess).toMatchObject({ key: 'a', outcome: 'miss', source: 'database', latencyMs: 80 })
    expect(hit.lastAccess).toMatchObject({ key: 'a', outcome: 'hit', source: 'cache', latencyMs: 5 })
    expect(hit.metrics).toMatchObject({ requests: 2, hits: 1, misses: 1, hitRate: 0.5 })
  })

  it('moves hits to the front and evicts the least recently used entry', () => {
    const first = requestCache(cache(), 'a')
    const second = requestCache(first, 'b')
    const refreshed = requestCache(second, 'a')
    const evicted = requestCache(refreshed, 'c')

    expect(refreshed.entries.map((entry) => entry.key)).toEqual(['a', 'b'])
    expect(evicted.entries.map((entry) => entry.key)).toEqual(['c', 'a'])
    expect(evicted.lastAccess?.evictedKey).toBe('b')
    expect(evicted.metrics.evictions).toBe(1)
  })

  it('supports a zero-capacity cache without retaining entries', () => {
    const state = requestCache(cache(0), 'a')

    expect(state.entries).toEqual([])
    expect(state.metrics.misses).toBe(1)
  })

  it('reports exact request latency and clears history without changing capacity', () => {
    const state = ['a', 'b', 'a', 'c', 'b'].reduce(requestCache, cache())
    expect(state.entries.map(({ key }) => key)).toEqual(['b', 'c'])
    expect(state.metrics).toMatchObject({
      requests: 5, hits: 1, misses: 4, evictions: 2, hitRate: 0.2,
      totalLatencyMs: 325, averageLatencyMs: 65,
    })
    expect(resetCache(state)).toEqual(cache())
  })

  it('is deterministic for the same request sequence', () => {
    const run = () => ['a', 'b', 'a', 'c'].reduce(requestCache, cache())

    expect(run()).toEqual(run())
  })
})

it.each([
  ['FIFO', 'a'], ['LRU', 'a'], ['LFU', 'b'], ['Random', 'b'],
] as const)('%s evicts the expected key in the shared lesson trace', (policy, victim) => {
  const initial = createCache({ ...cache().config, policy, seed: 1 })
  const run = (state = initial) => ['a', 'b', 'a', 'a', 'b', 'c'].reduce(requestCache, state)
  expect(run().lastAccess?.evictedKey).toBe(victim)
  expect(run().metrics).toMatchObject({ requests: 6, hits: 3, misses: 3, evictions: 1 })
  expect(run(resetCache(run()))).toEqual(run())
})

it('breaks LFU ties by recency and enforces the cache boundary', () => {
  const initial = createCache({ ...cache().config, policy: 'LFU' })
  expect(['a', 'b', 'c'].reduce(requestCache, initial).lastAccess?.evictedKey).toBe('a')
  expect(cache(500).config.capacity).toBe(5)
  expect(cache(Infinity).config.capacity).toBe(0)
  expect(() => requestCache(initial, 'unknown')).toThrow(RangeError)
  expect(() => createCache({ ...initial.config, cacheLatencyMs: -1 })).toThrow(RangeError)
})
