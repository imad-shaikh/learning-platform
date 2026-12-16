import { describe, expect, it } from 'vitest'
import { loadBalancingQuestions } from '@/content/questions/load-balancing'
import { gradeAnswer } from '@/content/questions/types'
import {
  allQuestionsAttempted,
  attemptedQuestionCount,
  correctQuestionCount,
  emptyProgress,
  incorrectQuestionIds,
  loadModuleProgress,
  loadProgress,
  moduleIsComplete,
  recordQuestionResult,
  saveModuleProgress,
  saveProgress,
} from '@/features/assessment/progress'

const storage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  }
}

describe('learning progress', () => {
  it('grades answers with the question explanation', () => {
    const question = loadBalancingQuestions[0]
    expect(gradeAnswer(question, question.correctOptionId)).toEqual({ correct: true, explanation: question.explanation })
    expect(gradeAnswer(question, 'a').correct).toBe(false)
  })

  it('persists attempted, correct, and incorrect answers independently', () => {
    const browserStorage = storage()
    let progress = emptyProgress()
    progress = recordQuestionResult(progress, 'first', true)
    progress = recordQuestionResult(progress, 'second', false)
    saveProgress({ ...progress, challengeComplete: true }, browserStorage)

    const loaded = loadProgress(browserStorage)
    expect(loaded.questionResults).toEqual({
      first: { attempted: true, correct: true },
      second: { attempted: true, correct: false },
    })
    expect(attemptedQuestionCount(loaded)).toBe(2)
    expect(correctQuestionCount(loaded)).toBe(1)
    expect(incorrectQuestionIds(loaded)).toEqual(['second'])
    expect(moduleIsComplete(loaded, 2)).toBe(true)
  })

  it('migrates legacy answered IDs without losing attempts or challenge state', () => {
    const browserStorage = storage()
    browserStorage.setItem('signal-forge:load-balancing-progress', JSON.stringify({ answeredQuestionIds: ['legacy-one'], challengeComplete: true }))

    expect(loadProgress(browserStorage)).toEqual({
      questionResults: { 'legacy-one': { attempted: true, correct: false } },
      challengeComplete: true,
    })
  })

  it('persists progress independently for another module', () => {
    const browserStorage = storage()
    const progress = recordQuestionResult(emptyProgress(), 'caching-first-check', true)
    saveModuleProgress('caching', progress, browserStorage)

    expect(loadModuleProgress('caching', browserStorage)).toEqual(progress)
    expect(loadProgress(browserStorage)).toEqual(emptyProgress())
  })

  it('recognizes when every question has been attempted', () => {
    let progress = emptyProgress()
    for (const question of loadBalancingQuestions) progress = recordQuestionResult(progress, question.id, true)

    expect(allQuestionsAttempted(progress, loadBalancingQuestions)).toBe(true)
    expect(moduleIsComplete({ ...progress, challengeComplete: true }, loadBalancingQuestions.length)).toBe(true)
  })
})
