import type { ArticleId } from '@/content/manifest'

export interface ReviewQuestion {
  id: string
  lessonId?: ArticleId
  prompt: string
  options: Array<{ id: string; label: string }>
  correctOptionId: string
  explanation: string
}

export const gradeAnswer = (question: ReviewQuestion, optionId: string) => ({
  correct: question.correctOptionId === optionId,
  explanation: question.explanation,
})
