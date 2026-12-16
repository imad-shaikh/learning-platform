import { describe, expect, it } from 'vitest'
import { getArticle, getArticleHeadings } from '@/content/lessons'
import { learningModules } from '@/content/modules'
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


describe('contextual lesson references', () => {
  it('connects each registered question to an existing section of its own lesson', () => {
    for (const module of learningModules) {
      for (const question of module.questions) {
        const lessonId = question.lessonId ?? module.articleId
        expect([module.articleId, module.companionLesson?.articleId], question.id).toContain(lessonId)
        const article = getArticle(lessonId)
        const reference = question.reference
        expect(article, question.id).toBeDefined()
        expect(reference, question.id).toBeDefined()
        if (!article || !reference) throw new Error(`Missing reference for ${question.id}`)
        expect(getArticleHeadings(article.source).map(({ id }) => id), question.id).toContain(reference.sectionId)
        if (reference.note !== undefined) expect(reference.note.trim(), question.id).not.toBe('')
      }
    }
  })
})
