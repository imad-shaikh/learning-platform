import { describe, expect, it } from 'vitest'
import { createCache, requestCache, resetCache } from '@/lib/caching/cache'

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
