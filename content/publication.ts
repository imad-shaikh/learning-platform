export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: 'bfadcf12b3f7b7cc2fcdde87f7c19cf79a3a10ea7fdfb8d3af08b021ad68ab8a',
    evidence: 'Approved caching prototype and user-requested render refinements in docs/caching-reference-pilot.md; final release review pending',
  },
}
