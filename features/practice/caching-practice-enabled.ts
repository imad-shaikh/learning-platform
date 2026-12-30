import { createHash } from 'node:crypto'
import { getArticleSource } from '@/content/manifest'
import { approvedCachingPractice, approvedLessons, matchesApproval } from '@/content/publication'
import { cachingBlueprint } from '@/content/questions/caching-blueprint'
import { cachingPracticeQuestions } from '@/content/questions/caching-pilot'
import type { PracticeQuestion } from '@/content/questions/types'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'

// Imported by server routes only. Approval covers both the bank and the qualifying blueprint.
export function isCachingPracticeApproved(questions: readonly PracticeQuestion[], blueprint: PracticeBlueprint) {
  const revision = createHash('sha256').update(JSON.stringify([questions, blueprint])).digest('hex')
  return matchesApproval(approvedCachingPractice, revision)
}

// Keep the internal draft export available for regression checks of the legacy shared quiz.
export const cachingPracticeEnabled = process.env.STKWISE_INCLUDE_DRAFTS !== '1' &&
  (process.env.STKWISE_REVIEW_CANDIDATES === '1' ||
    (matchesApproval(approvedLessons['019'], getArticleSource('019')?.revision) &&
      isCachingPracticeApproved(cachingPracticeQuestions, cachingBlueprint)))
