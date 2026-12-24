import type { ArticleId } from '@/content/manifest'

export interface ReviewQuestion {
  id: string
  lessonId?: ArticleId
  /** Anchor in lessonId (or the module's primary lesson). Note supplements gaps in the lesson. */
  reference?: { sectionId: string; note?: string }
  prompt: string
  options: Array<{ id: string; label: string }>
  correctOptionId: string
  explanation: string
}

export const gradeAnswer = (question: ReviewQuestion, optionId: string) => ({
  correct: question.correctOptionId === optionId,
  explanation: question.explanation,
})

type PracticePrompt = Pick<ReviewQuestion, 'id' | 'lessonId' | 'reference' | 'prompt' | 'explanation'> & {
  family: string
  title: string
  facts?: ReadonlyArray<readonly [label: string, value: string]>
  workload?: string[]
}

export type NumericField = { label: string; unit: string; value: number; tolerance: number }

export type PracticeQuestion = PracticePrompt & (
  | { kind: 'choice'; options: ReviewQuestion['options']; correctOptionId: string }
  | { kind: 'numeric'; fields: NumericField[] }
  | { kind: 'order'; tokens: string[]; positions: string[]; expected: string[] }
)

export type PracticeAnswer = string | string[]

export function isPracticeAnswer(value: unknown): value is PracticeAnswer {
  return typeof value === 'string' || (Array.isArray(value) && value.every((part) => typeof part === 'string'))
}

function isDecimal(value: string) {
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()) && Number.isFinite(Number(value))
}

export function hasPracticeAnswer(question: PracticeQuestion, answer?: PracticeAnswer): answer is PracticeAnswer {
  if (question.kind === 'choice') return question.options.some(({ id }) => id === answer)
  if (!Array.isArray(answer)) return false
  if (question.kind === 'numeric') return answer.length === question.fields.length && answer.every(isDecimal)
  return answer.length === question.positions.length && new Set(answer).size === answer.length &&
    answer.every((token) => question.tokens.includes(token))
}

export function gradePracticeAnswer(question: PracticeQuestion, answer?: PracticeAnswer): boolean {
  if (!hasPracticeAnswer(question, answer)) return false
  if (question.kind === 'choice') return gradeAnswer(question, answer as string).correct
  if (!Array.isArray(answer)) return false
  if (question.kind === 'order') return question.expected.every((token, index) => token === answer[index])
  return question.fields.every(({ value, tolerance }, index) => {
    const entered = Number(answer[index])
    const roundingError = Number.EPSILON * Math.max(Math.abs(entered), Math.abs(value), 1)
    return Math.abs(entered - value) <= tolerance + roundingError
  })
}
