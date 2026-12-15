import { cachePolicies, createCache, requestCache, writeCache, type CacheAccess, type CachePolicy, type CacheState } from './cache'

export const cacheKeys = ['A', 'B', 'C', 'D', 'E'] as const
export type CacheKey = (typeof cacheKeys)[number]
export const maxCacheOperations = 60
export const strategies = { aside: 'Cache-aside', through: 'Read-through', write: 'Write-through', behind: 'Write-behind' } as const
export type Strategy = keyof typeof strategies
export const isWriteStrategy = (strategy: Strategy) => strategy === 'write' || strategy === 'behind'
export const workloads = {
  repeated: { label: 'Repeated requests', keys: ['A','B','A','A','C','B','A','D','B','C','A','B'] },
  scan: { label: 'Sequential scan', keys: ['A','B','C','D','E','A','B','C','D','E'] },
  mixed: { label: 'Mixed requests', keys: ['A','B','A','C','A','D','B','E','A','C','B','A'] },
  manual: { label: 'Manual requests', keys: [] },
} as const satisfies Record<string, { label: string; keys: readonly CacheKey[] }>

export type Wire = 'clientOut' | 'clientIn' | 'cacheOut' | 'cacheIn' | 'appDb' | 'dbApp' | 'cacheDb' | 'dbCache'
type Database = Record<CacheKey, number>
export type ExperimentConfig = { capacity: number; policy: CachePolicy; strategy: Strategy }
export type Experiment = {
  config: ExperimentConfig
  cache: CacheState
  database: Database
  history: readonly CacheAccess[]
}
export type ExperimentFrame = {
  wire: Wire; title: string; detail: string
  entries: CacheState['entries']; database: Database; acknowledged: boolean; pending: boolean
  result?: 'hit' | 'miss'
}

export function createExperiment(config: ExperimentConfig): Experiment {
  return {
    config,
    cache: createCache({ ...config, items: [...cacheKeys], cacheLatencyMs: 5, databaseLatencyMs: 80, seed: 1 }),
    database: { A: 20, B: 20, C: 20, D: 20, E: 20 },
    history: [],
  }
}

function execute(state: Experiment, key: CacheKey) {
  if (!cacheKeys.includes(key) || state.history.length >= maxCacheOperations) return null
  const writing = isWriteStrategy(state.config.strategy)
  const value = state.database[key] + (writing ? 5 : 0)
  const cache = writing ? writeCache(state.cache, key, String(value)) : requestCache(state.cache, key)
  const access = cache.lastAccess!
  const database = writing ? { ...state.database, [key]: value } : state.database
  return { access, value, after: { ...state, cache, database, history: [...state.history, access] } }
}

export function planCacheOperation(state: Experiment, key: CacheKey) {
  const result = execute(state, key)
  if (!result) return null
  const { after, access, value } = result
  const { strategy, policy } = state.config
  const writing = isWriteStrategy(strategy)
  const eviction = access.evictedKey ? ` Evicted ${access.evictedKey} (${policy}).` : ''
  const frames: ExperimentFrame[] = []
  let view = { entries: state.cache.entries, database: state.database, acknowledged: false, pending: false }
  const add = (wire: Wire, title: string, detail: string, changes: Partial<typeof view> = {}, result?: ExperimentFrame['result']) => {
    view = { ...view, ...changes }
    frames.push({ ...view, wire, title, detail, result })
  }

  add('clientOut', writing ? `Client writes ${key}` : `Client requests ${key}`, writing ? `Update ${key} to $${value}.` : `Read item ${key}.`)
  add('cacheOut', writing ? 'Write request' : 'Cache lookup', writing ? 'The app sends the update to the cache layer.' : 'The app checks the cache.')
  if (!writing) {
    if (access.outcome === 'hit') {
      add('cacheIn', 'Cache hit', `Return ${key} from cache.`, { entries: after.cache.entries }, 'hit')
    } else if (strategy === 'aside') {
      add('cacheIn', 'Cache miss', `${key} is absent.`, {}, 'miss')
      add('appDb', 'Read database', 'The application fetches the record.')
      add('dbApp', 'Database response', `The database returns ${key}.`)
      add('cacheOut', 'Fill cache', `Store ${key}.${eviction}`, { entries: after.cache.entries })
    } else {
      add('cacheDb', 'Load missing item', 'The cache layer invokes its database loader.', {}, 'miss')
      add('dbCache', 'Fill cache', `The database returns ${key}.${eviction}`, { entries: after.cache.entries })
      add('cacheIn', 'Return data', 'The cache layer returns the result.')
    }
    add('clientIn', 'Read complete', `The client receives ${key}. ${access.latencyMs} ms from the ${access.source}.${eviction}`,
      { acknowledged: true }, access.outcome)
  } else if (strategy === 'write') {
    add('cacheDb', 'Persist write', 'The cache layer sends the update to the database.')
    add('dbCache', 'Commit confirmed', `Update the cached copy.${eviction}`, { entries: after.cache.entries, database: after.database })
    add('cacheIn', 'Write complete', 'Both stores hold the new value.')
    add('clientIn', 'Acknowledge client', 'Success is returned after both stores update.', { acknowledged: true })
  } else {
    add('cacheIn', 'Accept and queue', `Cache ${key} at $${value} and queue the update.${eviction}`, { entries: after.cache.entries, pending: true })
    add('clientIn', 'Acknowledge early', 'The client receives success while the database still holds the old value.', { acknowledged: true })
    add('cacheDb', 'Flush queued write', 'The cache layer sends the pending update to the database.')
    add('dbCache', 'Flush confirmed', 'The database confirms the update and the queue clears.', { database: after.database, pending: false })
  }
  return { key, frames, after }
}

export function compareCachePolicies(state: Experiment) {
  return cachePolicies.map((policy) => {
    let replay = createExperiment({ ...state.config, policy })
    for (const { key } of state.history) replay = execute(replay, key as CacheKey)!.after
    return { policy, ...replay.cache.metrics }
  })
}
