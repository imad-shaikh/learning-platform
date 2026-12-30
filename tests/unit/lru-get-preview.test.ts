import { describe, expect, test } from 'vitest'
import { gradePracticeAnswer, hasPracticeAnswer } from '@/content/questions/types'
import { checkLearn } from '@/features/lru-get-preview/learn-fixture'
import { lruGetPractice } from '@/features/lru-get-preview/practice-fixture'
import { createCache, requestCache, writeCache } from '@/features/simulations/caching/engine/cache'

describe('LRU get preview', () => {
  const cache = createCache({
    capacity: 2, policy: 'LRU', cacheLatencyMs: 2, databaseLatencyMs: 20, items: ['A', 'B', 'C', 'X'],
  })
  const initial = writeCache(writeCache(cache, 'A', '12'), 'B', '27')

  test('the correct hit and write match the production LRU engine and the independently derived orders', () => {
    const hit = requestCache(initial, 'A')
    const put = writeCache(hit, 'C', '36')
    expect(hit.lastAccess?.outcome).toBe('hit')
    expect(hit.entries.map(({ key }) => key)).toEqual(['A', 'B'])
    expect(put.lastAccess?.evictedKey).toBe('B')
    expect(put.entries.map(({ key }) => key)).toEqual(['C', 'A'])

    const result = checkLearn(['miss', 'mark', 'value'])
    expect(result).toMatchObject({ miss: 'Returns MISS', hit: 'Returns 12', evicted: 'B', feedback: [] })
    expect(result?.afterHit).toEqual([...hit.entries].reverse())
    expect(result?.afterPut).toEqual([...put.entries].reverse())
  })

  test('returning the cache hit without refreshing recency evicts the freshly read key', () => {
    const result = checkLearn(['miss', 'skip', 'value'])
    expect(result).toMatchObject({ miss: 'Returns MISS', hit: 'Returns 12', evicted: 'A' })
    expect(result?.afterHit.map(({ key }) => key)).toEqual(['A', 'B'])
    expect(result?.afterPut.map(({ key }) => key)).toEqual(['B', 'C'])
    expect(result?.feedback.map(({ line }) => line)).toEqual(['Line 4'])
    expect(result?.afterPut).toEqual([...writeCache(initial, 'C', '36').entries].reverse())
  })

  test('the miss and return distractors only affect their own branches', () => {
    const result = checkLearn(['miss-value', 'mark', 'hit-miss'])
    expect(result).toMatchObject({ miss: 'Lookup error', hit: 'Returns MISS', evicted: 'B' })
    expect(result?.feedback.map(({ line }) => line)).toEqual(['Line 3', 'Line 5'])
    expect(checkLearn(['miss', null, 'value'])).toBeNull()
    expect(checkLearn(['miss', 'mark', 'miss'])).toBeNull()
  })

  test('Practice grades implementation order and its own three-entry trace', () => {
    const question = lruGetPractice
    const guard = 'if key absent: return MISS'
    const promote = 'mark_mru(key)'
    const read = 'return value(key)'
    expect(gradePracticeAnswer(question, [guard, promote, read])).toBe(true)
    expect(gradePracticeAnswer(question, [guard, read, promote])).toBe(false)
    expect(gradePracticeAnswer(question, [promote, guard, read])).toBe(false)
    expect(gradePracticeAnswer(question, [guard, 'leave order unchanged', read])).toBe(false)
    expect(gradePracticeAnswer(question, ['if key absent: return 0', promote, read])).toBe(false)
    expect(hasPracticeAnswer(question, [guard, promote])).toBe(false)

    const empty = createCache({ ...cache.config, capacity: 3, items: ['D', 'E', 'F', 'G', 'X'] })
    const full = ['D', 'E', 'F'].reduce((state, key) => writeCache(state, key, key), empty)
    // The miss exits before any engine transition. Only the hit and insertion mutate recency.
    const put = writeCache(requestCache(full, 'D'), 'G', 'G')
    expect(put.entries.map(({ key }) => key)).toEqual(['G', 'D', 'F'])
    expect(put.lastAccess?.evictedKey).toBe('E')
    expect(writeCache(full, 'G', 'G').lastAccess?.evictedKey).toBe('D')
  })
})
