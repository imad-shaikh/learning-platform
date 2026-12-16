'use client'

import { browserProgressStorage } from '@/features/assessment/progress-storage'
import { useEffect, useState } from 'react'
import { gradeAnswer, type ReviewQuestion } from '@/content/questions/types'
import { allQuestionsAttempted, emptyProgress, loadModuleProgress, moduleProgressKey, questionProgress, saveModuleProgress } from '@/features/assessment/progress'
import { advanceQuizSession, beginIncorrectReview, selectQuizAnswer, startQuizSession, submitQuizAnswer, type QuizSession } from '@/features/assessment/quiz-session'
import { browserQuizDraftStorage, loadQuizDraft, restoreMatchingSelection, saveQuizDraft } from '@/features/assessment/quiz-draft'

/**
 * Shared client controller for full-bank and lesson-specific quiz views.
 * The caller owns layout, accessible focus, navigation and reference presentation.
 * Keep questions referentially stable for a given module/scope.
 */
export function useQuizSession(moduleId: string, questions: ReviewQuestion[], scope = 'bank') {
  const [session, setSession] = useState(() => startQuizSession(questions, emptyProgress()))
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const stored = loadModuleProgress(moduleId, browserProgressStorage())
    setSession(loadQuizDraft(moduleId, questions, stored, browserQuizDraftStorage(), scope))
    setHydrated(true)
  }, [moduleId, questions, scope])

  const { progress, questionId, selectedOption, submitted, reviewQueue, reviewPosition } = session
  const question = questionId ? questions.find((item) => item.id === questionId) : undefined
  const result = question && selectedOption && submitted ? gradeAnswer(question, selectedOption) : null
  const { attempted: attemptedCount, correct: correctCount } = questionProgress(progress, questions)
  const incorrectCount = attemptedCount - correctCount
  const complete = hydrated && allQuestionsAttempted(progress, questions) && !question

  function updateSession(next: QuizSession) {
    const storage = browserQuizDraftStorage()
    // Carry a pending selection only when moving to that exact question.
    const resolved = next.questionId !== session.questionId
      ? restoreMatchingSelection(moduleId, next, questions, storage)
      : next
    setSession(resolved)
    saveQuizDraft(moduleId, resolved, questions, storage, scope)
  }

  function submitAnswer() {
    const next = submitQuizAnswer(session, questions, loadModuleProgress(moduleId, browserProgressStorage()))
    if (next === session) return
    saveModuleProgress(moduleId, next.progress, browserProgressStorage())
    updateSession(next)
  }

  return {
    hydrated,
    question,
    selectedOption,
    submitted,
    result,
    attemptedCount,
    questionResults: progress.questionResults,
    correctCount,
    incorrectCount,
    complete,
    progressUnsaved: hydrated && Boolean(browserProgressStorage()?.hasUnsaved(moduleProgressKey(moduleId))),
    reviewQuestionCount: reviewQueue?.length,
    questionNumber: reviewQueue ? reviewPosition + 1 : questions.findIndex((item) => item.id === questionId) + 1,
    lastQuestion: reviewQueue ? reviewPosition === reviewQueue.length - 1 : allQuestionsAttempted(progress, questions),
    selectAnswer: (optionId: string) => updateSession(selectQuizAnswer(session, questions, optionId)),
    submitAnswer,
    nextQuestion: () => updateSession(advanceQuizSession(session, questions)),
    reviewIncorrect: () => updateSession(beginIncorrectReview(session, questions)),
  }
}
