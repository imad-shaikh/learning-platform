export type LessonApproval = { revision: string; evidence: string }

/** Approve an exact source revision only after review of the lesson and its rendered interactions. */
export const approvedLessons: Readonly<Record<string, LessonApproval>> = {
  '019': {
    revision: 'ca97e94da12e06da2780740aeecd8b122a1ab8dcee4e59accdcb068a14cbee90',
    evidence: 'Approved caching prototype and user-requested render refinements in docs/caching-reference-pilot.md; final release review pending',
  },
}
