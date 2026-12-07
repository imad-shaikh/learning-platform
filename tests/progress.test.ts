import { describe, expect, it } from 'vitest'
import { emptyProgress, loadModuleProgress, loadProgress, moduleIsComplete, saveModuleProgress, saveProgress } from '@/lib/progress'
import { gradeAnswer, loadBalancingQuestions } from '@/content/questions/load-balancing'

const storage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  }
}

describe('load-balancing practice', () => {
  it('grades answers with the question explanation', () => {
    const question = loadBalancingQuestions[0]
    expect(gradeAnswer(question, question.correctOptionId)).toEqual({ correct: true, explanation: question.explanation })
    expect(gradeAnswer(question, 'a').correct).toBe(false)
  })

  it('persists local progress and recognizes module completion', () => {
    const browserStorage = storage()
    const progress = { answeredQuestionIds: loadBalancingQuestions.map((question) => question.id), challengeComplete: true }
    saveProgress(progress, browserStorage)
    expect(loadProgress(browserStorage)).toEqual(progress)
    expect(moduleIsComplete(progress, loadBalancingQuestions.length)).toBe(true)
    expect(moduleIsComplete(emptyProgress(), loadBalancingQuestions.length)).toBe(false)
  })

  it('persists progress independently for another module', () => {
    const browserStorage = storage()
    const progress = { answeredQuestionIds: ['caching-first-check'], challengeComplete: false }
    saveModuleProgress('caching', progress, browserStorage)

    expect(loadModuleProgress('caching', browserStorage)).toEqual(progress)
    expect(loadProgress(browserStorage)).toEqual(emptyProgress())
  })
})
