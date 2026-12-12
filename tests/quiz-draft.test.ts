import { describe, expect, it } from 'vitest'
import { cachingQuestions as questions } from '@/content/questions/caching'
import { emptyProgress, recordQuestionResult } from '@/lib/progress'
import { beginIncorrectReview, selectQuizAnswer, startQuizSession, submitQuizAnswer } from '@/lib/quiz-session'
import { loadQuizDraft, quizDraftKey, saveQuizDraft } from '@/lib/quiz-draft'

const first = questions[0]
const second = questions[1]
function storage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
  }
}

describe('quiz drafts', () => {
  it('restores an unsubmitted selection without recording an attempt', () => {
    const store = storage()
    const progress = emptyProgress()
    const selected = selectQuizAnswer(startQuizSession(questions, progress), questions, first.correctOptionId)
    saveQuizDraft('caching', selected, questions, store)
    expect(loadQuizDraft('caching', questions, progress, store)).toEqual(selected)
    expect(JSON.parse(store.getItem(quizDraftKey('caching'))!)).not.toHaveProperty('progress')
    expect(progress.questionResults).toEqual({})
  })

  it('advances after a submitted answer and does not reuse a stale draft', () => {
    const store = storage()
    const progress = emptyProgress()
    const selected = selectQuizAnswer(startQuizSession(questions, progress), questions, first.correctOptionId)
    saveQuizDraft('caching', selected, questions, store)
    const submitted = submitQuizAnswer(selected, questions)
    expect(loadQuizDraft('caching', questions, submitted.progress, store).questionId).toBe(second.id)
    saveQuizDraft('caching', submitted, questions, store)
    expect(loadQuizDraft('caching', questions, submitted.progress, store)).toMatchObject({
      questionId: second.id, selectedOption: null, submitted: false,
    })
  })

  it('keeps module and lesson-scope drafts separate while accepting shared results', () => {
    const store = storage()
    const selected = selectQuizAnswer(startQuizSession(questions, emptyProgress()), questions, first.correctOptionId)
    saveQuizDraft('caching', selected, questions, store, 'lesson-019')
    expect(loadQuizDraft('caching', questions, emptyProgress(), store).selectedOption).toBeNull()
    expect(loadQuizDraft('other', questions, emptyProgress(), store, 'lesson-019').selectedOption).toBeNull()
    const latest = recordQuestionResult(emptyProgress(), first.id, true)
    expect(loadQuizDraft('caching', questions, latest, store, 'lesson-019').questionId).toBe(second.id)
  })

  it('resumes incorrect review with its remaining queue after a submission', () => {
    const store = storage()
    const progress = questions.reduce((p, q, i) => recordQuestionResult(p, q.id, i > 1), emptyProgress())
    const review = beginIncorrectReview(startQuizSession(questions, progress), questions)
    const submitted = submitQuizAnswer(selectQuizAnswer(review, questions, first.correctOptionId), questions)
    saveQuizDraft('caching', submitted, questions, store)
    expect(loadQuizDraft('caching', questions, submitted.progress, store)).toMatchObject({
      questionId: second.id, reviewQueue: [first.id, second.id], reviewPosition: 1, submitted: false,
    })
    const repaired = recordQuestionResult(submitted.progress, second.id, true)
    expect(loadQuizDraft('caching', questions, repaired, store).questionId).toBeNull()
  })

  it('ignores malformed, obsolete, or inaccessible storage', () => {
    const store = storage()
    const key = quizDraftKey('caching')
    const fallback = startQuizSession(questions, emptyProgress())
    for (const invalid of ['{', 'null', JSON.stringify({ questionId: first.id, selectedOption: 'invalid', reviewQueue: null }), JSON.stringify({ questionId: 'removed', selectedOption: null, reviewQueue: null }), JSON.stringify({ questionId: first.id, selectedOption: null, reviewQueue: [first.id], reviewPosition: 0 })]) {
      store.setItem(key, invalid)
      expect(loadQuizDraft('caching', questions, emptyProgress(), store)).toEqual(fallback)
    }
    for (const invalid of [
      '[]',
      '42',
      JSON.stringify({ questionId: first.id, selectedOption: 1, reviewQueue: null }),
      JSON.stringify({ questionId: first.id, selectedOption: null, reviewQueue: [first.id, 1], reviewPosition: 0 }),
      JSON.stringify({ questionId: first.id, selectedOption: null, reviewQueue: [first.id], reviewPosition: '0' }),
    ]) {
      store.setItem(key, invalid)
      expect(loadQuizDraft('caching', questions, emptyProgress(), store)).toEqual(fallback)
    }
    const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') }, removeItem: () => { throw new Error('blocked') } }
    expect(loadQuizDraft('caching', questions, emptyProgress(), blocked)).toEqual(fallback)
    expect(() => saveQuizDraft('caching', fallback, questions, blocked)).not.toThrow()
    saveQuizDraft('caching', startQuizSession([], emptyProgress()), [], store)
    expect(store.getItem(key)).toBeNull()
  })
})
