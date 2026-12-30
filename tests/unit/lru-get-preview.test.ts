import { describe, expect, test } from 'vitest'
import { gradePracticeAnswer } from '@/content/questions/types'
import { cachingLruGetQuestion } from '@/content/questions/caching-lru-get-preview'
import { cachingBlueprint } from '@/content/questions/caching-blueprint'
import { cachingPracticeQuestions } from '@/content/questions/caching-pilot'
import { publicCatalog } from '@/content/catalog'
import { emptyProgress } from '@/features/assessment/progress'
import { selectPracticeQuestions } from '@/features/assessment/practice-session'
import { isCachingPracticeApproved } from '@/features/practice/caching-practice-enabled'
import { resolveQuestionReference } from '@/features/practice/question-references'
import { checkLearn } from '@/features/simulations/caching/lesson/lru-get-fixture'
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

  test('Practice grades the faulty hit and distinguishes it from a correct refresh', () => {
    const question = cachingLruGetQuestion
    const empty = createCache({ ...cache.config, capacity: 3, items: ['K', 'M', 'N', 'P'] })
    const full = ['K', 'M', 'N'].reduce((state, key) => writeCache(state, key, key), empty)

    // K stays least recent if get(K) returns its value without a state transition.
    const buggy = writeCache(writeCache(full, 'M', 'updated'), 'P', 'P')
    expect(buggy.lastAccess?.evictedKey).toBe('K')
    expect(buggy.entries.map(({ key }) => key)).toEqual(['P', 'M', 'N'])
    const correct = writeCache(writeCache(requestCache(full, 'K'), 'M', 'updated'), 'P', 'P')
    expect(correct.lastAccess?.evictedKey).toBe('N')
    expect(correct.entries.map(({ key }) => key)).toEqual(['P', 'M', 'K'])

    for (const option of question.options) {
      expect(gradePracticeAnswer(question, option.id)).toBe(option.label === buggy.lastAccess?.evictedKey)
    }
  })

  test('the preview variant fills the existing LRU family and links to the approved explanation', () => {
    const bank = [cachingLruGetQuestion, ...cachingPracticeQuestions]
    const queue = selectPracticeQuestions(bank, emptyProgress(), cachingBlueprint, 'qualifying')
    expect(queue).toHaveLength(cachingBlueprint.families.length)
    expect(queue[cachingBlueprint.families.indexOf('lru-order')]).toBe(cachingLruGetQuestion.id)
    expect(isCachingPracticeApproved(bank, cachingBlueprint)).toBe(false)

    const module = publicCatalog.module('caching')!
    const reference = resolveQuestionReference(module, cachingLruGetQuestion, publicCatalog.lesson)
    expect(reference?.href).toBe('/learn/019/#least-recently-used-lru')
  })
})
