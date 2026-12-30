export type LessonApproval = { revision: string; evidence: string }

export function matchesApproval(approval: LessonApproval | undefined, revision: string | undefined) {
  return Boolean(approval?.evidence.trim() && approval.revision === revision)
}

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: 'bfadcf12b3f7b7cc2fcdde87f7c19cf79a3a10ea7fdfb8d3af08b021ad68ab8a',
    evidence: 'User-approved Caching Learn V3 and rendered refinements, released in c2c72e2. See docs/learning/caching-reference.md.',
  },
  'binary-search-trees': {
    revision: '17547988f31b1b101f2ee86ab33c9025c6eadda106617b419e10492572037e34',
    evidence: 'User explicitly approved publication of the reviewed BST lesson on 2026-12-30.',
  },
  'avl-trees': {
    revision: 'b80852b250b9faf89ef6b751b39e61fe1f59e0a9408eb479c5dcd2fdf3d65b45',
    evidence: 'User explicitly approved publication of the reviewed AVL lesson on 2026-12-30.',
  },
}

export const approvedCachingPractice: LessonApproval = {
  revision: '3dc085c5cfcc2806c9fbf5bcc2f334f081cf4adfa813e08d8ee9455afebdc78c',
  evidence: 'User-approved Caching Practice reference at 57b3c5f. See docs/learning/caching-practice.md.',
}

// Each lesson-specific practice assessment is approved independently.
export const approvedBstPractice: LessonApproval = {
  revision: '54f98c8d41950aa454f3c0893d7efa5c41a40d21a75de322258134952fdb67a7',
  evidence: 'User-approved BST learning release including the reviewed independent Practice assessment, 2026-12-30.',
}
export const approvedAvlPractice: LessonApproval = {
  revision: '6bd7039884a7a6ea5c6921257aac016e527287d62ad2354e9f012343d3255504',
  evidence: 'User-approved AVL learning release including the reviewed independent Practice assessment, 2026-12-30.',
}
