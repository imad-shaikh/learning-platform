// Qualifying blueprint for the BST lesson assessment. Families are listed in lesson order; the qualifying run
// draws one unseen member per family, so a learner can pass BST without ever seeing an AVL question.
export const bstBlueprint = {
  families: ['ordering', 'search', 'deletion', 'traversal', 'extrema', 'neighbors', 'complexity'],
  passingScore: 6,
  standardSize: 7,
  timedSize: 5,
} as const
