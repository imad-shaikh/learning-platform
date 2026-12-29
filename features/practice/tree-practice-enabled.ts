import { createHash } from 'node:crypto'
import { approvedBstPractice, approvedAvlPractice, type LessonApproval } from '@/content/publication'
import { bstPracticeQuestions } from '@/content/questions/bst-practice'
import { bstBlueprint } from '@/content/questions/bst-blueprint'
import { avlPracticeQuestions } from '@/content/questions/avl-practice'
import { avlBlueprint } from '@/content/questions/avl-blueprint'
import type { PracticeQuestion } from '@/content/questions/types'
import type { LearningModuleSummary, LessonPractice } from '@/content/modules'
import { binarySearchTreeQuestions } from '@/content/questions/binary-search-trees'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'

// Imported by server routes only. Approval covers both the bank and its qualifying blueprint, hashed together.
function isPracticeApproved(approval: LessonApproval, questions: readonly PracticeQuestion[], blueprint: PracticeBlueprint) {
  const revision = createHash('sha256').update(JSON.stringify([questions, blueprint])).digest('hex')
  return revision === approval.revision && Boolean(approval.evidence.trim())
}

// A tree-practice assessment ships to production only when its own approval matches. The review preview uses
// STKWISE_REVIEW_CANDIDATES to render the drafts for inspection while they are still unapproved.
const scoredExport = process.env.STKWISE_INCLUDE_DRAFTS !== '1'
const reviewCandidates = process.env.STKWISE_REVIEW_CANDIDATES === '1'

export const bstPracticeEnabled = scoredExport && (reviewCandidates || isPracticeApproved(approvedBstPractice, bstPracticeQuestions, bstBlueprint))
export const avlPracticeEnabled = scoredExport && (reviewCandidates || isPracticeApproved(approvedAvlPractice, avlPracticeQuestions, avlBlueprint))

export { bstPracticeQuestions, bstBlueprint, avlPracticeQuestions, avlBlueprint }

// Each published lesson is decided on its own: its approved assessment, or else the review questions it already
// published, kept under the shared module key. `module` comes from the public catalog, which drops an
// unpublished companion lesson, so an approval here can never expose that lesson's questions.
export function withLessonPractice(module: LearningModuleSummary): LearningModuleSummary {
  if (module.id !== 'binary-search-trees') return module
  const lessons = [
    { id: module.articleId, enabled: bstPracticeEnabled, bank: bstPracticeQuestions },
    ...(module.companionLesson ? [{ id: module.companionLesson.articleId, enabled: avlPracticeEnabled, bank: avlPracticeQuestions }] : []),
  ]
  if (!lessons.some(({ enabled }) => enabled)) return module
  const lessonPractice: Record<string, LessonPractice> = Object.fromEntries(lessons.map(({ id, enabled, bank }) => [id, enabled
    ? { assessmentId: id, questionIds: bank.map((question) => question.id), scored: true }
    : { assessmentId: module.id, scored: false, questionIds: binarySearchTreeQuestions
      .filter(({ lessonId }) => (lessonId ?? module.articleId) === id).map((question) => question.id) }]))
  return { ...module, lessonPractice }
}
