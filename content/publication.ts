export type LessonApproval = { revision: string; evidence: string }

export function matchesApproval(approval: LessonApproval | undefined, revision: string | undefined) {
  return Boolean(approval?.evidence.trim() && approval.revision === revision)
}

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: '3bbd75d91a65e0fde13db14bf36812d99735018fbfbc5b96940013226e9da6f8',
    evidence: 'User explicitly approved publication of the exact Caching Learn revision with the LRU get activity in 8eef164 on 2026-12-30.',
  },
  'binary-search-trees': {
    revision: '4c04c82536698e8dcaca885bf713230825df419ea227e8d77259a1bcc8ca6034',
    evidence: 'User approved the revised BST lesson, including guided checks, worked example, activity, and responsive layout in the local review on 2026-12-31.',
  },
  'avl-trees': {
    revision: '117eb1f44f15f6d521919ba280fac9300e4627368662734517c8cb9c5106a17d',
    evidence: 'User approved the revised AVL lesson, including guided checks, worked example, activity, and responsive layout in the local review on 2026-12-31.',
  },
}

export const approvedCachingPractice: LessonApproval = {
  revision: '60bff9a940f98aeacc546c3339f9587156447f9c729af683525e9a5cb09f6443',
  evidence: 'User explicitly approved publication of the exact Caching Practice bank and blueprint with the LRU recency question in 8eef164 on 2026-12-30.',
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
