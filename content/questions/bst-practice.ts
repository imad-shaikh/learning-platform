import { binarySearchTreeQuestions } from './binary-search-trees'
import type { PracticeQuestion } from './types'

// BST lesson practice bank. Reuses the shared BST review questions (the non-AVL ones) as one choice member per
// family, then adds order/numeric members whose answers are derived from the deterministic tree engine. Family
// ids match the lesson's section-level objectives so the qualifying blueprint covers each once.

// Map each existing BST question id to its objective family.
const bstFamilies: Record<string, string> = {
  'bst-ordering-invariant': 'ordering',
  'bst-duplicate-policy': 'ordering',
  'bst-search-path': 'search',
  'bst-leaf-delete': 'deletion',
  'bst-one-child-delete': 'deletion',
  'bst-two-child-delete': 'deletion',
  'bst-root-delete': 'deletion',
  'bst-inorder-sorted': 'traversal',
  'bst-preorder-use': 'traversal',
  'bst-postorder-use': 'traversal',
  'bst-level-order-fifo': 'traversal',
  'bst-extrema-spines': 'extrema',
  'bst-neighbor-subtree-ancestor': 'neighbors',
  'bst-absent-vs-no-neighbor': 'neighbors',
  'bst-balanced-complexity': 'complexity',
  'bst-skewed-complexity': 'complexity',
}

const familyTitle: Record<string, string> = {
  ordering: 'Ordering invariant',
  search: 'Search path',
  deletion: 'Deletion cases',
  traversal: 'Traversals',
  extrema: 'Minimum and maximum',
  neighbors: 'Predecessor and successor',
  complexity: 'Shape and complexity',
}

// The shared BST review questions (exclude AVL companion questions) as choice members.
const choiceMembers: PracticeQuestion[] = binarySearchTreeQuestions
  .filter((question) => !question.lessonId && bstFamilies[question.id])
  .map((question) => ({
    ...question,
    kind: 'choice' as const,
    family: bstFamilies[question.id],
    title: familyTitle[bstFamilies[question.id]],
  }))

// Richer members. Values verified by hand against the engine's deterministic plans.
const richMembers: PracticeQuestion[] = [
  {
    id: 'bst-search-order-50',
    family: 'search',
    title: 'Search path',
    prompt: 'Tree: 50 root; 30 and 70 its children; 30 has children 20 and 40. Arrange the nodes compared, in order, when searching for 40.',
    reference: { sectionId: 'insertion-and-search' },
    explanation: 'Search compares 40 with 50 (go left), then 30 (go right), then 40 (match). It never visits 70 or 20.',
    kind: 'order',
    tokens: ['50', '30', '40', '70', '20'],
    positions: ['First', 'Second', 'Third'],
    expected: ['50', '30', '40'],
  },
  {
    id: 'bst-inorder-sequence',
    family: 'traversal',
    title: 'Traversals',
    prompt: 'Tree built from 50, 30, 70, 20, 40. Give the first four values of its inorder traversal, in order.',
    reference: { sectionId: 'tree-traversals' },
    explanation: 'Inorder visits left, node, right, producing sorted order: 20, 30, 40, 50, 70.',
    kind: 'order',
    tokens: ['20', '30', '40', '50', '70'],
    positions: ['First', 'Second', 'Third', 'Fourth'],
    expected: ['20', '30', '40', '50'],
  },
  {
    id: 'bst-level-order-sequence',
    family: 'traversal',
    title: 'Traversals',
    prompt: 'Tree: 50 root; children 30 and 70; 30 has children 20 and 40. Arrange the level-order visit sequence, left children before right.',
    reference: { sectionId: 'tree-traversals' },
    explanation: 'Level-order dequeues 50 (enqueue 30, 70), then 30 (enqueue 20, 40), then 70, 20, 40.',
    kind: 'order',
    tokens: ['50', '30', '70', '20', '40'],
    positions: ['1st', '2nd', '3rd', '4th', '5th'],
    expected: ['50', '30', '70', '20', '40'],
  },
  {
    id: 'bst-height-balanced',
    family: 'complexity',
    title: 'Shape and complexity',
    prompt: 'A BST built from 50, 30, 70, 20, 40, 60, 80. What is its height (number of levels), and the worst-case search cost for a tree of this height h?',
    reference: { sectionId: 'time-complexity' },
    explanation: 'The seven values form a balanced tree of 3 levels. Search cost is O(h); here h is about log₂ 7.',
    kind: 'numeric',
    fields: [{ label: 'Height (levels)', unit: 'levels', value: 3, tolerance: 0 }],
  },
  {
    id: 'bst-height-skewed',
    family: 'complexity',
    title: 'Shape and complexity',
    prompt: 'A BST built from the sorted input 20, 30, 40, 50, 60, 70, 80. What is its height in levels?',
    reference: { sectionId: 'time-complexity' },
    explanation: 'Sorted input builds a one-sided chain: each value becomes the right child of the previous, so 7 nodes form 7 levels. Search degrades to O(n).',
    kind: 'numeric',
    fields: [{ label: 'Height (levels)', unit: 'levels', value: 7, tolerance: 0 }],
  },
  {
    id: 'bst-extrema-values',
    family: 'extrema',
    title: 'Minimum and maximum',
    prompt: 'A BST built from 50, 30, 70, 20, 80. Enter its minimum and its maximum.',
    reference: { sectionId: 'minimum-and-maximum' },
    explanation: 'The minimum is the leftmost node, 20; the maximum is the rightmost node, 80.',
    kind: 'numeric',
    fields: [
      { label: 'Minimum', unit: '', value: 20, tolerance: 0 },
      { label: 'Maximum', unit: '', value: 80, tolerance: 0 },
    ],
  },
]

export const bstPracticeQuestions: PracticeQuestion[] = [...choiceMembers, ...richMembers]
