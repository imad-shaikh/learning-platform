export interface CacheConfig {
  capacity: number
  cacheLatencyMs: number
  databaseLatencyMs: number
  items: string[]
}

export interface CacheEntry {
  key: string
  value: string
}

export interface CacheAccess {
  key: string
  outcome: 'hit' | 'miss'
  source: 'cache' | 'database'
  latencyMs: number
  evictedKey?: string
}

export interface CacheMetrics {
  requests: number
  hits: number
  misses: number
  evictions: number
  hitRate: number
  totalLatencyMs: number
  averageLatencyMs: number
}

export interface CacheState {
  config: CacheConfig
  entries: CacheEntry[]
  metrics: CacheMetrics
  lastAccess: CacheAccess | null
}

const normalizeCapacity = (capacity: number) => Math.max(0, Math.floor(Number.isFinite(capacity) ? capacity : 0))

const calculateMetrics = (requests: number, hits: number, misses: number, evictions: number, totalLatencyMs: number): CacheMetrics => ({
  requests,
  hits,
  misses,
  evictions,
  hitRate: requests === 0 ? 0 : hits / requests,
  totalLatencyMs,
  averageLatencyMs: requests === 0 ? 0 : totalLatencyMs / requests,
})

export const createCache = (config: CacheConfig): CacheState => {
  const normalizedConfig = { ...config, capacity: normalizeCapacity(config.capacity), items: [...config.items] }
  return {
    config: normalizedConfig,
    entries: [],
    metrics: calculateMetrics(0, 0, 0, 0, 0),
    lastAccess: null,
  }
}

export const requestCache = (previous: CacheState, key: string): CacheState => {
  const index = previous.entries.findIndex((entry) => entry.key === key)
  const hit = index >= 0
  const latencyMs = hit ? previous.config.cacheLatencyMs : previous.config.databaseLatencyMs
  const currentEntry = hit ? previous.entries[index] : { key, value: key }
  const withoutCurrent = hit ? previous.entries.filter((entry) => entry.key !== key) : previous.entries
  const evictedEntry = !hit && previous.config.capacity > 0 && withoutCurrent.length >= previous.config.capacity
    ? withoutCurrent[withoutCurrent.length - 1]
    : undefined
  const entries = hit
    ? [currentEntry, ...withoutCurrent]
    : previous.config.capacity > 0
      ? [currentEntry, ...withoutCurrent].slice(0, previous.config.capacity)
      : []
  const requests = previous.metrics.requests + 1
  const hits = previous.metrics.hits + (hit ? 1 : 0)
  const misses = previous.metrics.misses + (hit ? 0 : 1)
  const evictions = previous.metrics.evictions + (evictedEntry ? 1 : 0)

  return {
    ...previous,
    entries,
    metrics: calculateMetrics(requests, hits, misses, evictions, previous.metrics.totalLatencyMs + latencyMs),
    lastAccess: {
      key,
      outcome: hit ? 'hit' : 'miss',
      source: hit ? 'cache' : 'database',
      latencyMs,
      evictedKey: evictedEntry?.key,
    },
  }
}

export const resetCache = (state: CacheState) => createCache(state.config)
