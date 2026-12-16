import { describe, expect, it } from 'vitest'
import { getArticle, getArticleHeadings, getArticleSection } from '@/content/lessons'
import { learningModules, questionsForLesson } from '@/content/modules'
import { resolveQuestionReference } from '@/features/practice/question-references'

describe('lesson section extraction', () => {
  it('keeps duplicate heading IDs aligned with the article navigation', () => {
    const source = 'Intro\n\n## Overview\n\nFirst body.\n\n### Details\n\nNested body.\n\n## Overview\n\nSecond body.'
    expect(getArticleSection(source, 'overview')).toEqual({ level: 2, title: 'Overview', id: 'overview', source: 'First body.' })
    expect(getArticleSection(source, 'details')?.source).toBe('Nested body.')
    expect(getArticleSection(source, 'overview-2')?.source).toBe('Second body.')
    expect(getArticleSection(source, 'missing')).toBeUndefined()
  })
  it('ignores heading-like text inside backtick and tilde fences without truncating sections', () => {
    const source = [
      '## First', 'Intro.', '````markdown', '## Not a heading', '```',
      '### Still code', '````', '~~~text', '## Also code', '~~~', '## Second', 'End.',
    ].join('\n')
    expect(getArticleHeadings(source).map(({ id }) => id)).toEqual(['first', 'second'])
    expect(getArticleSection(source, 'first')?.source).toContain('### Still code')
    expect(getArticleSection(source, 'first')?.source).toContain('## Also code')
    expect(getArticleSection(source, 'second')?.source).toBe('End.')
  })

  it('assigns unique IDs even when authored headings resemble generated suffixes', () => {
    const source = '## Overview\n## Overview-2\n## Overview\n## Overview\n## Overview-2'
    expect(getArticleHeadings(source).map(({ id }) => id)).toEqual([
      'overview', 'overview-2', 'overview-3', 'overview-4', 'overview-2-2',
    ])
  })

  it('handles CRLF, optional indentation and closing heading markers', () => {
    const source = '  ## First ##\r\nBody.\r\n### Second\r\nEnd.'
    expect(getArticleHeadings(source).map(({ id }) => id)).toEqual(['first', 'second'])
    expect(getArticleSection(source, 'first')?.source).toBe('Body.')
    expect(getArticleSection(source, 'second')?.source).toBe('End.')
  })

  it('keeps an unterminated code fence inside the current section', () => {
    const source = '## First\n```python\n## Code comment'
    expect(getArticleHeadings(source).map(({ id }) => id)).toEqual(['first'])
    expect(getArticleSection(source, 'first')?.source).toBe('```python\n## Code comment')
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
