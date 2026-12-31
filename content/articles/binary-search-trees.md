---
id: "binary-search-trees"
title: "Binary Search Trees"
description: "Understand how binary search trees organize values, support updates, and trade speed for shape."
pubDate: "December 9 2026"
learningOrder: 1
tags: ["Data Structures", "Algorithms", "Trees", "DSA", "Beginner"]
sources:
  - "https://algs4.cs.princeton.edu/32bst/"
  - "https://algs4.cs.princeton.edu/32bst/LevelOrder.java.html"
  - "https://opendatastructures.org/ods-python/6_2_BinarySearchTree_Unbala.html"
  - "https://www.cse.iitb.ac.in/~akg/courses/2025-ds/lec-06-bst.pdf#page=24"
---

A binary search tree (BST) is a binary tree with an ordering invariant: for every node, all keys in its left subtree are smaller and all keys in its right subtree are larger.

## The Ordering Invariant

The invariant covers whole subtrees. With root 50 and children 30 and 70, every key under 30 is below 50 and every key under 70 is above 50. Searching this tree for 42 moves left at 50, then right at 30, and discards a subtree at each step.

<BstOrderingTrace />

## Insertion and Search

Search and insertion share one comparison path: at each node go left if the target is smaller, right if larger, and stop on a match. Search returns the matching node or fails at a missing child. Insertion places the new key at that first empty link; into an empty tree it becomes the root.

```ts
function search(
  node: Node | null,
  key: number,
): Node | null {
  if (!node) return null
  if (node.value === key) {
    return node
  }
  const next = key < node.value
    ? node.left
    : node.right
  return search(next, key)
}
```

Duplicate keys are ignored.

<InlineQuestion
  kind="Consider"
  prompt="A search for 45 reaches node 50. Which subtree can you discard?"
  options='["Left subtree", "Right subtree"]'
  answer="Right subtree"
  explanation="Every key in the right subtree is greater than 50, so 45 can only be in the left subtree."
/>

<BstSearchInsertTrace />

## Deletion

Deletion has three cases, by the number of children of the node being removed:

- **Leaf:** clear the parent's link to it.
- **One child:** connect that child to the parent in the node's place.
- **Two children:** copy the inorder successor (the smallest key in the right subtree) into the node, then delete that successor. The successor has no left child, so its removal is a leaf or one-child case.

The root follows the same rules.

<BstDeletionTrace />

## Tree Traversals

The three depth-first orders differ only in when a node is visited relative to its subtrees:

| Order | Visit sequence | Yields | Typical use |
| --- | --- | --- | --- |
| Inorder | left, node, right | sorted keys (for a BST) | read keys in order |
| Preorder | node, left, right | parent before descendants | serialize structure |
| Postorder | left, right, node | descendants before parent | free or evaluate a subtree |

Level-order (breadth-first) visits one level at a time using a FIFO queue: enqueue the root, then repeatedly dequeue a node, visit it, and enqueue its left child before its right.

<BstTraversalTrace />

Every traversal is O(n) time. Depth-first uses O(h) stack space for height h; level-order uses O(w) queue space for the widest level w.

## Minimum and Maximum

The minimum is the leftmost node, reached by following left links from the root; the maximum is the rightmost. Each is an O(h) walk. An empty tree has neither.

## Predecessor and Successor

A key's inorder predecessor is the next-smaller key and its successor the next-larger. Each has two cases, by whether the relevant subtree exists:

- **Subtree case:** the successor of a node with a right subtree is that subtree's minimum; the predecessor of a node with a left subtree is that subtree's maximum.
- **Ancestor case:** with no such subtree, the successor is the nearest ancestor reached by turning left on the search path (the predecessor, by turning right).

<BstNeighborDiagram />

Both cases are O(h). The minimum has no predecessor and the maximum no successor.

<LessonWorkedExample number="1" title="Finding an inorder successor">

Insert 40, 20, 60, 50, 70, 45 into an empty BST. Find the successor of 40.

<LessonSolution>

40 has a right subtree. Start at 60, then follow left children to 50 and 45. Since 45 has no left child, it is the smallest key in the right subtree and therefore the successor of 40.

</LessonSolution>
</LessonWorkedExample>

## Time Complexity

Search, insertion, and deletion each cost O(h) for a tree of height h. Height depends on insertion order: a balanced tree of n keys has height ~log₂ n, giving O(log n); sorted input produces a one-sided chain of height n, degrading these operations to O(n). Traversal is always O(n). The same seven keys build either shape:

<BstShapeTrace />

AVL and red-black trees add rotations to bound the height at O(log n).

## Activity: Construct a BST

<LessonActivity>
Insert 40, 20, 60, 10, 30, 50, 25 into an empty BST. Sketch the tree before answering either question.

<InlineQuestion
  prompt="If you insert 27 into this tree, which node becomes its parent?"
  options='["20", "25", "30", "40"]'
  answer="25"
  explanation="The search follows 40 → 20 → 30 → 25. The right child of 25 is empty, so 27 is inserted there."
/>

<InlineQuestion
  prompt="In the original tree, which key replaces 20 when you delete it using the inorder successor?"
  options='["10", "25", "30", "40"]'
  answer="25"
  explanation="20 has two children. Its right subtree starts at 30, whose left child is 25. That is the smallest key in the subtree."
/>
</LessonActivity>

## Sources

- [Algorithms, 4th Edition: Binary Search Trees](https://algs4.cs.princeton.edu/32bst/) — Robert Sedgewick and Kevin Wayne, Princeton.
- [Algorithms, 4th Edition: LevelOrder implementation](https://algs4.cs.princeton.edu/32bst/LevelOrder.java.html) — queue-based level-order traversal.
- [Open Data Structures: Binary Search Trees](https://opendatastructures.org/ods-python/6_2_BinarySearchTree_Unbala.html) — Pat Morin.
- [IIT Bombay: Binary Search Trees lecture](https://www.cse.iitb.ac.in/~akg/courses/2025-ds/lec-06-bst.pdf#page=24) — subtree and ancestor cases for successor lookup.
