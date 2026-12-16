import { createCache, requestCache, type CachePolicy } from '../engine/cache'

export function traceCache(items: string[], capacity: number, policy: CachePolicy = 'LRU') {
  let cache = createCache({ capacity, items, policy, cacheLatencyMs: 5, databaseLatencyMs: 80 })
  return items.map((key) => {
    cache = requestCache(cache, key)
    return cache
  })
}

export const cachingLruExample = traceCache(['A', 'B', 'A', 'C'], 2)
