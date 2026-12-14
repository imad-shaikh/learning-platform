export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: 'e84f8f312a96992151ce1795d585c027204760117f0593a5969346d6b84f39f9',
    evidence: 'Approved caching prototype and user-requested render refinements in docs/caching-reference-pilot.md; final release review pending',
  },
}
