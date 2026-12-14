export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: '6816f437f0e5c9ea0e68ebb67c831cd0dd9629feb7030eca0b7e8f21b23a7835',
    evidence: 'Approved caching prototype and user-requested render refinements in docs/caching-reference-pilot.md; final release review pending',
  },
}
