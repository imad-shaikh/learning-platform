export const cachePolicies = ['FIFO', 'LRU', 'LFU', 'Random'] as const
export type CachePolicy = (typeof cachePolicies)[number]
export const MAX_CACHE_CAPACITY = 5

export interface CacheConfig {
  capacity: number
  cacheLatencyMs: number
  databaseLatencyMs: number
  items: string[]
  policy?: CachePolicy
  seed?: number
}

export interface CacheEntry {
  key: string
  value: string
  insertedAt: number
  accesses: number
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
  randomState: number
}

const normalizeCapacity = (capacity: number) => Math.min(MAX_CACHE_CAPACITY, Math.max(0, Math.floor(Number.isFinite(capacity) ? capacity : 0)))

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
  if (![config.cacheLatencyMs, config.databaseLatencyMs].every((v) => Number.isFinite(v) && v >= 0)) {
    throw new RangeError('Cache and database latencies must be finite and nonnegative.')
  }
  if (config.policy && !cachePolicies.includes(config.policy)) throw new RangeError('Unknown eviction policy.')
  const normalizedConfig = { ...config, capacity: normalizeCapacity(config.capacity), items: [...config.items] }
  return {
    config: normalizedConfig,
    entries: [],
    metrics: calculateMetrics(0, 0, 0, 0, 0),
    lastAccess: null,
    randomState: (config.seed ?? 1) >>> 0,
  }
}

function accessCache(previous: CacheState, key: string, writtenValue?: string): CacheState {
  if (!previous.config.items.includes(key)) throw new RangeError('Unknown cache key.')
  const index = previous.entries.findIndex((entry) => entry.key === key)
  const hit = index >= 0
  const latencyMs = writtenValue !== undefined ? 0 : hit ? previous.config.cacheLatencyMs : previous.config.databaseLatencyMs
  const value = writtenValue ?? previous.entries[index]?.value ?? key
  const currentEntry = hit
    ? { ...previous.entries[index], value, accesses: previous.entries[index].accesses + 1 }
    : { key, value, accesses: 1, insertedAt: previous.metrics.requests }
  let remaining = hit ? previous.entries.filter((entry) => entry.key !== key) : previous.entries
  let evictedEntry: CacheEntry | undefined
  let randomState = previous.randomState
  if (!hit && previous.config.capacity > 0 && remaining.length >= previous.config.capacity) {
    switch (previous.config.policy ?? 'LRU') {
      case 'FIFO':
        evictedEntry = remaining.reduce((a, b) => b.insertedAt < a.insertedAt ? b : a)
        break
      case 'LFU':
        // Entries are MRU first. Of equal-frequency entries, evict the least recent.
        evictedEntry = remaining.reduce((a, b) => b.accesses <= a.accesses ? b : a)
        break
      case 'Random':
        // 32-bit LCG. Advance only when there is an eviction.
        randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
        evictedEntry = remaining[Math.floor(randomState / 0x100000000 * remaining.length)]
        break
      default:
        evictedEntry = remaining[remaining.length - 1]
    }
    remaining = remaining.filter((entry) => entry !== evictedEntry)
  }
  const entries = previous.config.capacity ? [currentEntry, ...remaining] : []
  const requests = previous.metrics.requests + 1
  const hits = previous.metrics.hits + (hit ? 1 : 0)
  const misses = previous.metrics.misses + (hit ? 0 : 1)
  const evictions = previous.metrics.evictions + (evictedEntry ? 1 : 0)

  return {
    ...previous,
    entries,
    randomState,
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

export const requestCache = (state: CacheState, key: string) => accessCache(state, key)

/** Writes allocate on absence and update access order/count. Write timing is outside this model. */
export const writeCache = (state: CacheState, key: string, value: string) => accessCache(state, key, value)

export const resetCache = (state: CacheState) => createCache(state.config)
