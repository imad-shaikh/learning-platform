import type { ReviewQuestion } from '@/content/questions/types'
import { isQuestionAttempted, type ModuleProgress } from '@/features/assessment/progress'
import { advanceQuizSession, startQuizSession, type QuizSession } from '@/features/assessment/quiz-session'

type DraftStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
type Questions = readonly ReviewQuestion[]
export const quizDraftKey = (moduleId: string, scope = 'bank') => `stackwise:${moduleId}:quiz-draft:${scope}:v1`
const selectionKey = (moduleId: string, questionId: string) => `stackwise:${moduleId}:quiz-selection:${questionId}:v1`

// Access can throw in restricted browser contexts. Quiz functionality remains available.
export function browserQuizDraftStorage(): DraftStorage | undefined {
  try { return typeof window === 'undefined' ? undefined : window.sessionStorage } catch { return undefined }
}

/**
 * Restore only a matching, unanswered question's selection. Scoped review
 * queues and their retry selections stay independent from normal attempts.
 */
export function restoreMatchingSelection(
  moduleId: string, session: QuizSession, questions: Questions, storage?: DraftStorage,
): QuizSession {
  if (!session.questionId || session.submitted || session.reviewQueue ||
      isQuestionAttempted(session.progress, session.questionId)) return session
  try {
    const option = storage?.getItem(selectionKey(moduleId, session.questionId))
    const question = questions.find(({ id }) => id === session.questionId)
    if (option && question?.options.some(({ id }) => id === option)) {
      return { ...session, selectedOption: option }
    }
  } catch { /* Selection transfer is optional. */ }
  return session
}

/** Durable results remain exclusively in ModuleProgress. Drafts are only UI state. */
export function loadQuizDraft(
  moduleId: string, questions: Questions, progress: ModuleProgress,
  storage?: DraftStorage, scope = 'bank',
): QuizSession {
  const fallback = restoreMatchingSelection(moduleId, startQuizSession(questions, progress), questions, storage)
  try {
    const raw = storage?.getItem(quizDraftKey(moduleId, scope))
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback
    const value = parsed as Record<string, unknown>
    const question = questions.find(({ id }) => id === value.questionId)
    if (!question) return fallback
    const selectedOption = value.selectedOption
    if (selectedOption !== null &&
        (typeof selectedOption !== 'string' || !question.options.some(({ id }) => id === selectedOption))) return fallback
    if (value.reviewQueue === null) {
      if (question.id !== fallback.questionId) return fallback
      // Prefer the newest matching shared selection over an older scoped draft.
      return { ...fallback, selectedOption: fallback.selectedOption ?? selectedOption }
    }

    // An incorrect-answer review may contain earlier answers that were repaired.
    // Resume only an existing, still-incorrect current item; discard stale or malformed queues.
    const queue: unknown = value.reviewQueue
    const position: unknown = value.reviewPosition
    if (!Array.isArray(queue) || typeof position !== 'number' || !Number.isInteger(position) ||
        position < 0 || position >= queue.length || queue[position] !== question.id ||
        new Set(queue).size !== queue.length ||
        !queue.every((id): id is string => typeof id === 'string' && questions.some((q) => q.id === id) && isQuestionAttempted(progress, id)) ||
        progress.questionResults[question.id]?.correct !== false) return fallback
    return { ...fallback, questionId: question.id, selectedOption, reviewQueue: queue, reviewPosition: position }
  } catch { return fallback }
}

export function saveQuizDraft(
  moduleId: string, session: QuizSession, questions: Questions,
  storage?: DraftStorage, scope = 'bank',
) {
  try {
    // Submitted answers already live in ModuleProgress. Keep the established
    // reload behavior: resume the next question rather than resubmit feedback.
    if (session.questionId && !session.reviewQueue) {
      const key = selectionKey(moduleId, session.questionId)
      if (session.submitted) {
        storage?.removeItem(key)
      } else if (!isQuestionAttempted(session.progress, session.questionId) && session.selectedOption &&
          questions.find(({ id }) => id === session.questionId)?.options.some(({ id }) => id === session.selectedOption)) {
        storage?.setItem(key, session.selectedOption)
      }
    }
    const next = session.submitted ? advanceQuizSession(session, questions) : session
    const key = quizDraftKey(moduleId, scope)
    if (!next.questionId) {
      storage?.removeItem(key)
      return
    }
    storage?.setItem(key, JSON.stringify({
      questionId: next.questionId,
      selectedOption: next.selectedOption,
      reviewQueue: next.reviewQueue,
      reviewPosition: next.reviewPosition,
    }))
  } catch { /* Draft storage is optional. */ }
}
