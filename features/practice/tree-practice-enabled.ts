import { createHash } from 'node:crypto'
import { approvedBstPractice, approvedAvlPractice, type LessonApproval } from '@/content/publication'
import { bstPracticeQuestions } from '@/content/questions/bst-practice'
import { bstBlueprint } from '@/content/questions/bst-blueprint'
import { avlPracticeQuestions } from '@/content/questions/avl-practice'
import { avlBlueprint } from '@/content/questions/avl-blueprint'
import type { PracticeQuestion } from '@/content/questions/types'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'

// Imported by server routes only. Approval covers both the bank and its qualifying blueprint, hashed together.
function isPracticeApproved(approval: LessonApproval, questions: readonly PracticeQuestion[], blueprint: PracticeBlueprint) {
  const revision = createHash('sha256').update(JSON.stringify([questions, blueprint])).digest('hex')
  return revision === approval.revision && Boolean(approval.evidence.trim())
}

// A tree-practice assessment ships to production only when its own approval matches. The review preview uses
// STKWISE_REVIEW_CANDIDATES to render the drafts for inspection while they are still unapproved.
const reviewCandidates = process.env.STKWISE_REVIEW_CANDIDATES === '1'

export const bstPracticeEnabled = reviewCandidates || isPracticeApproved(approvedBstPractice, bstPracticeQuestions, bstBlueprint)
export const avlPracticeEnabled = reviewCandidates || isPracticeApproved(approvedAvlPractice, avlPracticeQuestions, avlBlueprint)

export { bstPracticeQuestions, bstBlueprint, avlPracticeQuestions, avlBlueprint }
