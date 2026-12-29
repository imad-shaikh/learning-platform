export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: 'bfadcf12b3f7b7cc2fcdde87f7c19cf79a3a10ea7fdfb8d3af08b021ad68ab8a',
    evidence: 'User-approved Caching Learn V3 and rendered refinements, released in c2c72e2. See docs/learning/caching-reference.md.',
  },
}

export const approvedCachingPractice: LessonApproval = {
  revision: '3dc085c5cfcc2806c9fbf5bcc2f334f081cf4adfa813e08d8ee9455afebdc78c',
  evidence: 'User-approved Caching Practice reference at 57b3c5f. See docs/learning/caching-practice.md.',
}

// Lesson-specific practice assessments. Empty revision/evidence means NOT approved: the gate is fail-closed,
// so BST and AVL practice stay out of the production build until the user approves each exact bank+blueprint.
export const approvedBstPractice: LessonApproval = { revision: '', evidence: '' }
export const approvedAvlPractice: LessonApproval = { revision: '', evidence: '' }
