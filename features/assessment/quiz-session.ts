import { gradeAnswer, type ReviewQuestion } from '@/content/questions/types'
import { incorrectQuestionIds, isQuestionAttempted, recordQuestionResult, type ModuleProgress } from '@/features/assessment/progress'

export interface QuizSession {
  progress: ModuleProgress
  questionId: string | null
  selectedOption: string | null
  submitted: boolean
  reviewQueue: string[] | null
  reviewPosition: number
}

type Questions = readonly ReviewQuestion[]

export function startQuizSession(questions: Questions, progress: ModuleProgress): QuizSession {
  return {
    progress,
    questionId: questions.find(({ id }) => !isQuestionAttempted(progress, id))?.id ?? null,
    selectedOption: null,
    submitted: false,
    reviewQueue: null,
    reviewPosition: 0,
  }
}

export function selectQuizAnswer(session: QuizSession, questions: Questions, optionId: string): QuizSession {
  const question = questions.find(({ id }) => id === session.questionId)
  if (session.submitted || !question?.options.some(({ id }) => id === optionId)) return session
  return { ...session, selectedOption: optionId }
}

export function submitQuizAnswer(
  session: QuizSession,
  questions: Questions,
  latestProgress = session.progress,
): QuizSession {
  const question = questions.find(({ id }) => id === session.questionId)
  if (session.submitted || !question || !session.selectedOption ||
      !question.options.some(({ id }) => id === session.selectedOption)) return session
  const { correct } = gradeAnswer(question, session.selectedOption)
  return {
    ...session,
    progress: recordQuestionResult(latestProgress, question.id, correct, session.selectedOption),
    submitted: true,
  }
}

export function advanceQuizSession(session: QuizSession, questions: Questions): QuizSession {
  if (!session.submitted) return session
  if (!session.reviewQueue) return startQuizSession(questions, session.progress)

  const reviewPosition = session.reviewPosition + 1
  const questionId = session.reviewQueue[reviewPosition]
  if (!questionId) return startQuizSession(questions, session.progress)
  return { ...session, questionId, reviewPosition, selectedOption: null, submitted: false }
}

export function beginIncorrectReview(session: QuizSession, questions: Questions): QuizSession {
  const reviewQueue = incorrectQuestionIds(session.progress).filter((id) => questions.some((question) => question.id === id))
  if (!reviewQueue.length) return session
  return { ...session, reviewQueue, reviewPosition: 0, questionId: reviewQueue[0], selectedOption: null, submitted: false }
}
