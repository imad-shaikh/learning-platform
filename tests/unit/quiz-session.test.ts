import { describe, expect, it } from 'vitest'
import { cachingQuestions as questions } from '@/content/questions/caching'
import { emptyProgress, questionProgress, recordQuestionResult } from '@/features/assessment/progress'
import { advanceQuizSession, beginIncorrectReview, selectQuizAnswer, startQuizSession, submitQuizAnswer } from '@/features/assessment/quiz-session'

const first = questions[0]
const second = questions[1]

describe('shared quiz session transitions', () => {
  it('resumes at the first unanswered stable ID', () => {
    const progress = recordQuestionResult(emptyProgress(), first.id, false)
    expect(startQuizSession(questions, progress).questionId).toBe(second.id)
    expect(startQuizSession([second], progress).questionId).toBe(second.id)
    expect(startQuizSession([first], progress).questionId).toBeNull()
  })

  it('rejects invalid selections, premature advancing and repeated submissions', () => {
    const initial = startQuizSession(questions, emptyProgress())
    expect(selectQuizAnswer(initial, questions, 'invalid')).toBe(initial)
    expect(advanceQuizSession(initial, questions)).toBe(initial)
    expect(submitQuizAnswer(initial, questions)).toBe(initial)
    const selected = selectQuizAnswer(initial, questions, first.correctOptionId)
    expect(selected.selectedOption).toBe(first.correctOptionId)
    expect(initial.selectedOption).toBeNull()
    const submitted = submitQuizAnswer(selected, questions)
    expect(submitted.submitted).toBe(true)
    expect(submitted.progress.questionResults[first.id]).toEqual({ attempted: true, correct: true })
    expect(submitQuizAnswer(submitted, questions)).toBe(submitted)
    expect(selectQuizAnswer(submitted, questions, 'b')).toBe(submitted)
    expect(advanceQuizSession(submitted, questions)).toMatchObject({
      questionId: second.id, submitted: false, selectedOption: null,
    })
  })

  it('preserves other question results and challenge state on submission', () => {
    const selected = selectQuizAnswer(startQuizSession(questions, emptyProgress()), questions, first.correctOptionId)
    const latest = { ...recordQuestionResult(emptyProgress(), second.id, false), challengeComplete: true }
    const submitted = submitQuizAnswer(selected, questions, latest)
    expect(submitted.progress).toEqual({
      ...recordQuestionResult(latest, first.id, true),
      answerHistory: [{ questionId: first.id, correct: true, answer: first.correctOptionId, checkedAt: expect.any(Number) }],
    })
    expect(advanceQuizSession(submitted, questions).questionId).toBe(questions[2].id)
  })

  it('shares progress with a subset and ignores unrelated saved results in its counts', () => {
    const subset = [second]
    const initial = startQuizSession(subset, recordQuestionResult(emptyProgress(), first.id, true))
    const submitted = submitQuizAnswer(selectQuizAnswer(initial, subset, second.correctOptionId), subset)
    const finished = advanceQuizSession(submitted, subset)
    expect(finished.questionId).toBeNull()
    expect(questionProgress(finished.progress, subset)).toEqual({ attempted: 1, correct: 1 })
    expect(startQuizSession(questions, finished.progress).questionId).toBe(questions[2].id)
  })

  it('retries only incorrect questions in the requested bank without inflating attempts', () => {
    const progress = questions.reduce((p, q, i) => recordQuestionResult(p, q.id, i > 1), emptyProgress())
    const complete = startQuizSession(questions, progress)
    const review = beginIncorrectReview(complete, questions)
    expect(review.reviewQueue).toEqual([first.id, second.id])
    const repaired = submitQuizAnswer(selectQuizAnswer(review, questions, first.correctOptionId), questions)
    const next = advanceQuizSession(repaired, questions)
    expect(next.questionId).toBe(second.id)
    const secondRepaired = submitQuizAnswer(selectQuizAnswer(next, questions, second.correctOptionId), questions)
    const finished = advanceQuizSession(secondRepaired, questions)
    expect(finished.questionId).toBeNull()
    expect(finished.reviewQueue).toBeNull()
    expect(questionProgress(finished.progress, questions)).toEqual({ attempted: questions.length, correct: questions.length })
    expect(beginIncorrectReview(finished, questions)).toBe(finished)
  })
})
