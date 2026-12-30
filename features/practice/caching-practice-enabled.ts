import { createHash } from 'node:crypto'
import { getArticleSource } from '@/content/manifest'
import { approvedCachingPractice, approvedLessons } from '@/content/publication'
import { cachingBlueprint } from '@/content/questions/caching-blueprint'
import { cachingPracticeQuestions } from '@/content/questions/caching-pilot'
import type { PracticeQuestion } from '@/content/questions/types'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'

// Imported by server routes only. Approval covers both the bank and the qualifying blueprint.
export function isCachingPracticeApproved(questions: readonly PracticeQuestion[], blueprint: PracticeBlueprint) {
  const revision = createHash('sha256').update(JSON.stringify([questions, blueprint])).digest('hex')
  return revision === approvedCachingPractice.revision && Boolean(approvedCachingPractice.evidence.trim())
}

// Keep the internal draft export available for regression checks of the legacy shared quiz.
const lessonApproval = approvedLessons['019']
export const cachingPracticeEnabled = process.env.STKWISE_INCLUDE_DRAFTS !== '1' &&
  Boolean(lessonApproval?.evidence.trim() && lessonApproval.revision === getArticleSource('019')?.revision) &&
  isCachingPracticeApproved(cachingPracticeQuestions, cachingBlueprint)

export const cachingLruPreviewEnabled = process.env.NODE_ENV === 'development' &&
  process.env.STKWISE_LRU_PREVIEW === '1' && cachingPracticeEnabled

export async function getCachingPracticeBank() {
  if (!cachingLruPreviewEnabled) return { bank: cachingPracticeQuestions }

  const { cachingLruGetQuestion } = await import('@/content/questions/caching-lru-get-preview')
  return {
    // Prefer the new LRU variant in a fresh session while keeping the approved family and threshold.
    bank: [cachingLruGetQuestion, ...cachingPracticeQuestions],
    featuredQuestion: { id: cachingLruGetQuestion.id, label: 'Try the LRU question' },
  }
}
