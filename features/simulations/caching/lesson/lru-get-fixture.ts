import { createCache, requestCache, writeCache, type CacheState } from '@/features/simulations/caching/engine/cache'

export const learnSlots = [
  {
    label: 'Line 3',
    choices: [
      { id: 'miss-value', code: 'return value(key)', feedback: 'X is absent. Looking up its value fails. Return MISS from this branch.' },
      { id: 'miss', code: 'return MISS' },
    ],
  },
  {
    label: 'Line 4',
    choices: [
      { id: 'mark', code: 'mark_mru(key)' },
      { id: 'skip', code: 'leave order unchanged', feedback: 'A stays least recent, so the next insertion evicts the key you just read.' },
    ],
  },
  {
    label: 'Line 5',
    choices: [
      { id: 'hit-miss', code: 'return MISS', feedback: 'A is in the cache. Return its stored value to report the hit.' },
      { id: 'value', code: 'return value(key)' },
    ],
  },
] as const

export const learnCapacity = 2
export const learnMissKey = 'X'
export const learnHitKey = 'A'
export const learnInsertKey = 'C'
export const learnInsertValue = '36'

const emptyCache = createCache({
  capacity: learnCapacity, cacheLatencyMs: 1, databaseLatencyMs: 10,
  policy: 'LRU', items: [learnHitKey, 'B', learnInsertKey, learnMissKey],
})
const initialCache = writeCache(writeCache(emptyCache, learnHitKey, '12'), 'B', '27')

function leastRecentFirst(cache: CacheState) {
  return [...cache.entries].reverse()
}

export const learnInitial = leastRecentFirst(initialCache)

export function checkLearn(lines: ReadonlyArray<string | null>) {
  const selected = learnSlots.map(({ choices }, index) => choices.find(({ id }) => id === lines[index]))
  if (selected.some((choice) => !choice)) return null

  const updatesRecency = lines[1] === 'mark'
  const afterHit = updatesRecency ? requestCache(initialCache, learnHitKey) : initialCache
  const afterPut = writeCache(afterHit, learnInsertKey, learnInsertValue)
  const hitValue = afterHit.entries.find(({ key }) => key === learnHitKey)!.value

  return {
    // A cache-only get stops on a miss. The production request model reads through on a miss.
    miss: lines[0] === 'miss' ? 'Returns MISS' : 'Lookup error',
    hit: lines[2] === 'value' ? `Returns ${hitValue}` : 'Returns MISS',
    afterHit: leastRecentFirst(afterHit),
    afterPut: leastRecentFirst(afterPut),
    evicted: afterPut.lastAccess?.evictedKey,
    feedback: selected.flatMap((choice, index) => choice && 'feedback' in choice
      ? [{ line: learnSlots[index].label, message: choice.feedback }]
      : []),
  }
}
