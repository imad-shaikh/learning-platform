export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: '7bd215ab9c83c6d944916ba20187a99a30ea8455b22b9c177b46d9dc37bffb91',
    evidence: 'User-approved caching reference pilot recorded in docs/caching-reference-pilot.md',
  },
}
