import { describe, expect, it } from 'vitest'
import { cachingQuestions } from '@/content/questions/caching'
import { binarySearchTreeQuestions } from '@/content/questions/binary-search-trees'
import { loadBalancingQuestions } from '@/content/questions/load-balancing'

describe('review question banks', () => {
  it('keeps every question structurally gradeable', () => {
    for (const questions of [loadBalancingQuestions, cachingQuestions, binarySearchTreeQuestions]) {
      expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length)
      for (const question of questions) {
        expect(question.prompt.trim()).not.toBe('')
        expect(question.options.length).toBeGreaterThanOrEqual(3)
        expect(question.options.some((option) => option.id === question.correctOptionId)).toBe(true)
        expect(question.explanation.trim()).not.toBe('')
      }
    }
  })
})
