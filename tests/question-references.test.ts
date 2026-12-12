import { describe, expect, it } from 'vitest'
import { getArticle, getArticleSection } from '@/lib/content'
import { learningModules, questionsForLesson } from '@/lib/modules'
import { resolveQuestionReference } from '@/lib/question-references'

describe('lesson section extraction', () => {
  it('keeps duplicate heading IDs aligned with the article navigation', () => {
    const source = 'Intro\n\n## Overview\n\nFirst body.\n\n### Details\n\nNested body.\n\n## Overview\n\nSecond body.'
    expect(getArticleSection(source, 'overview')).toEqual({ level: 2, title: 'Overview', id: 'overview', source: 'First body.' })
    expect(getArticleSection(source, 'details')?.source).toBe('Nested body.')
    expect(getArticleSection(source, 'overview-2')?.source).toBe('Second body.')
    expect(getArticleSection(source, 'missing')).toBeUndefined()
  })
})

describe('question references and lesson subsets', () => {
  it('resolves every existing question to nonempty canonical lesson material', () => {
    for (const module of learningModules) {
      for (const question of module.questions) {
        const reference = resolveQuestionReference(module, question)
        expect(reference, question.id).toBeDefined()
        if (!reference) throw new Error(`Missing material for ${question.id}`)
        expect(reference.articleId).toBe(question.lessonId ?? module.articleId)
        expect(reference.href).toBe(`/learn/${reference.articleId}/#${question.reference?.sectionId}`)
        expect(reference.source.trim()).not.toBe('')
        expect(getArticle(reference.articleId)?.source).toContain(reference.source)
        expect(reference.note).toBe(question.reference?.note)
      }
    }
  })

  it('partitions a companion lesson without duplicating the underlying bank', () => {
    for (const module of learningModules) {
      const primary = questionsForLesson(module, module.articleId)
      const companion = module.companionLesson ? questionsForLesson(module, module.companionLesson.articleId) : []
      expect([...primary, ...companion].map(({ id }) => id).sort()).toEqual(module.questions.map(({ id }) => id).sort())
      expect(questionsForLesson(module, 'missing')).toEqual([])
      if (module.companionLesson) {
        expect(primary.length).toBeGreaterThan(0)
        expect(companion.length).toBeGreaterThan(0)
        expect(companion.every((q) => q.lessonId === module.companionLesson?.articleId)).toBe(true)
      }
    }
  })

  it('does not invent material for invalid or absent references', () => {
    const module = learningModules[0]
    const question = module.questions[0]
    expect(resolveQuestionReference(module, { ...question, reference: undefined })).toBeUndefined()
    expect(resolveQuestionReference(module, { ...question, reference: { sectionId: 'missing' } })).toBeUndefined()
    expect(resolveQuestionReference(module, { ...question, lessonId: 'avl-trees' })).toBeUndefined()
  })
})
