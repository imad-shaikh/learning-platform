import { binarySearchTreeQuestions } from './binary-search-trees'
import type { PracticeQuestion } from './types'

// AVL lesson practice bank, separate from BST. Reuses the AVL companion review questions as choice members and
// adds numeric/order members whose answers are verified against the AVL engine. A learner reaches this only
// from the AVL lesson, so passing BST never requires an AVL question.

const avlFamilies: Record<string, string> = {
  'avl-balance-factor-sign': 'balance-factor',
  'avl-height-and-duplicates': 'balance-factor',
  'avl-rr-insertion': 'rotation-case',
  'avl-ll-insertion': 'rotation-case',
  'avl-double-rotation-cases': 'rotation-case',
  'avl-rotation-preserves-order': 'rotation-order',
  'avl-delete-heavy-child-zero': 'delete-rebalance',
  'avl-delete-multiple-ancestors': 'delete-rebalance',
  'avl-vs-bst-complexity': 'complexity',
}

const familyTitle: Record<string, string> = {
  'balance-factor': 'Balance factors',
  'rotation-case': 'Rotation cases',
  'rotation-order': 'Rotations preserve order',
  'delete-rebalance': 'Deletion rebalancing',
  complexity: 'AVL versus BST cost',
}

const choiceMembers: PracticeQuestion[] = binarySearchTreeQuestions
  .filter((question) => question.lessonId === 'avl-trees' && avlFamilies[question.id])
  .map((question) => ({
    ...question,
    kind: 'choice' as const,
    family: avlFamilies[question.id],
    title: familyTitle[avlFamilies[question.id]],
  }))

// Richer members verified against the AVL engine's height/balance conventions (empty subtree height 0, leaf 1).
const richMembers: PracticeQuestion[] = [
  {
    id: 'avl-balance-factor-value',
    family: 'balance-factor',
    title: 'Balance factors',
    lessonId: 'avl-trees',
    prompt: 'A node has a left subtree of height 3 and a right subtree of height 1. Using balance = left height − right height, enter the balance factor.',
    reference: { sectionId: 'read-the-balance-factor' },
    explanation: '3 − 1 = 2. A factor of +2 is left-heavy and triggers a rotation.',
    kind: 'numeric',
    fields: [{ label: 'Balance factor', unit: '', value: 2, tolerance: 0 }],
  },
  {
    id: 'avl-rr-root',
    family: 'rotation-case',
    title: 'Rotation cases',
    lessonId: 'avl-trees',
    prompt: 'Insert 10, then 20, then 30 into an empty AVL tree. Enter the value at the root after rebalancing.',
    reference: { sectionId: 'predict-the-rotation' },
    explanation: 'The right-right case rotates left at 10, lifting 20 to the root with children 10 and 30.',
    kind: 'numeric',
    fields: [{ label: 'Root value', unit: '', value: 20, tolerance: 0 }],
  },
  {
    id: 'avl-lr-inorder',
    family: 'rotation-order',
    title: 'Rotations preserve order',
    lessonId: 'avl-trees',
    prompt: 'Insert 30, 10, 20 into an AVL tree. After the LR rotation, arrange the inorder traversal of the result.',
    reference: { sectionId: 'insertion-trace-a-double-rotation' },
    explanation: 'A rotation changes shape but not ordering. Inorder stays 10, 20, 30, with 20 at the root.',
    kind: 'order',
    tokens: ['10', '20', '30'],
    positions: ['First', 'Second', 'Third'],
    expected: ['10', '20', '30'],
  },
]

export const avlPracticeQuestions: PracticeQuestion[] = [...choiceMembers, ...richMembers]
