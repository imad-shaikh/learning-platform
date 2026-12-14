export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: '2b79dc1d0760d1ac8ec5d6cddd2337f7375057f2ea8dab45bdbf55601c917727',
    evidence: 'Approved caching prototype and user-requested render refinements in docs/caching-reference-pilot.md; final release review pending',
  },
}
