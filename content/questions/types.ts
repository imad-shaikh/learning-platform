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
