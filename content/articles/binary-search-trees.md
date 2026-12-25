---
id: "binary-search-trees"
title: "Binary Search Trees: Ordering, Operations, and Tradeoffs"
description: "Understand how binary search trees organize values, support updates, and trade speed for shape."
pubDate: "December 9 2026"
learningOrder: 1
tags: ["Data Structures", "Algorithms", "Trees", "DSA", "Beginner"]
sources:
  - "https://algs4.cs.princeton.edu/32bst/"
  - "https://algs4.cs.princeton.edu/32bst/LevelOrder.java.html"
  - "https://opendatastructures.org/ods-python/6_2_BinarySearchTree_Unbala.html"
  - "https://www.cse.iitb.ac.in/~akg/courses/2025-ds/lec-06-bst.pdf#page=24"
assetProvenance:
  source: "Original Stackwise illustration"
  license: "Original work"
  attribution: "Stackwise"
---

A binary search tree (BST) stores values in a shape that makes each comparison useful. For every node, values in the left subtree are smaller and values in the right subtree are larger. That ordering is an invariant: every operation must preserve it.

The structure is simple enough to draw, but its performance depends on its shape. A balanced tree keeps even its longest search path short. A tree built from already sorted input can collapse into a chain and lose that advantage.

## The Ordering Invariant

Consider a tree with 50 at the root, 30 on the left, and 70 on the right. A search for 42 compares with 50, moves left, then compares with 30 and moves right. Every comparison eliminates a subtree that cannot contain the value.

The rule applies to whole subtrees, not only immediate children. Every value below 30 must be less than 50, and every value below 70 must be greater than 50. This is why a local-looking insertion decision preserves a global invariant.

<BstOrderingTrace />

This module uses a unique-value policy: inserting a value already present in the tree leaves the tree unchanged. The Playground checks capacity before insertion and requires unique keys when loading a list. Other implementations place duplicates consistently on one side or store a count, but the policy must be explicit.

## Insertion and Search

Insertion and search follow the same comparison path. Start at the root. If the target equals the current value, the operation is done. If it is smaller, continue to the left child; if it is larger, continue to the right child. Insertion creates a node at the first empty child link.

```ts
function search(node: Node | null, target: number): Node | null {
  if (!node || node.value === target) return node
  return search(target < node.value ? node.left : node.right, target)
}
```

An empty tree is a valid starting state: its first inserted value becomes the root. A missing child during search means the value is absent. Neither case requires scanning unrelated branches.

<BstSearchInsertTrace />

## Deletion

Deletion has three cases. Deleting a leaf is the smallest: remove the parent’s link to it. If the node has one child, connect that child to the deleted node’s parent. Both changes preserve the values on each side of the parent.

The two-child case needs more care. Replace the deleted value with its inorder successor, the smallest value in its right subtree, then remove that successor from its original position. The copy happens before the unlink, so the repeated key is temporary and strict ordering returns once the unlink completes. The successor has no left child, so its own deletion reduces to the leaf or one-child case.

Deleting the root follows the same rules. The root reference changes when the root has zero or one child; with two children, the root keeps its node position while its value is replaced by the successor’s value.

<BstDeletionTrace />

## Tree Traversals

The three depth-first traversals differ only in when they visit the current node:

- Inorder visits left, node, right. For a BST with unique values, it produces sorted values.
- Preorder visits node, left, right. It records a parent before its descendants.
- Postorder visits left, right, node. It processes descendants before their parent.

Each order suits a different job. Inorder is a natural sorted readout. Preorder serializes a tree while preserving parent-before-child structure. Postorder processes children before a parent is removed.

Level-order traversal, the breadth-first order, visits every node one level at a time. A first-in, first-out (FIFO) queue keeps the frontier in that order: enqueue the root, then repeatedly remove the front node, visit it, and enqueue its left child before its right child. Children join behind nodes already waiting, so each level completes before the next, and left-before-right fixes the order within a level.

Select an order below and step through it. Watch where each order visits a node relative to its subtrees.

<BstTraversalTrace />

Every traversal visits each of the n nodes once, so it runs in O(n) time. A depth-first traversal uses O(h) stack space for a tree of height h; level-order uses O(w) queue space, where w is the widest level. Collecting the output adds O(n) space.

## Minimum and Maximum

The BST ordering invariant gives a direct route to either extreme. Follow left-child links from the root to find the minimum. Follow right-child links to find the maximum. In the example, these paths end at 20 and 80. Each lookup takes O(h) time for a tree of height h and O(1) working space when performed iteratively. An empty tree has neither a minimum nor a maximum.

## Predecessor and Successor

The inorder predecessor of a key is the greatest key smaller than it; its successor is the least key greater than it. These are neighbors in sorted order. First locate the key and confirm it exists. For a present node with a left subtree, its predecessor is the maximum of that subtree (follow right links); with a right subtree, its successor is the minimum of that subtree (follow left links). For 50, those subtree routes give predecessor 45 and successor 60.

If the relevant subtree is empty, use a candidate from the search path. When searching for a successor, save the current node each time the search turns left. Its key is larger than the target, and later candidates are closer. For a predecessor, save the node each time the search turns right. The search for 60 saves 70 when turning left from it. Since 60 has no right child, its successor is 70. Likewise, 40 has no left child and its predecessor is 30. The search and any descent into a child subtree take O(h) time together.

The visualizer requires a present key for these operations. A present minimum has no predecessor, and a present maximum has no successor. For an absent query, a *floor* or *ceiling* operation answers a related question by returning the greatest key at most the query or the least key at least the query, when one exists.

## Time Complexity

A tree's height, not its node count, controls the cost of a comparison-based operation. A roughly balanced tree with n nodes has height close to log₂ n, so search, insertion, and deletion run in O(log n). Traversing every node is always O(n).

If values arrive in sorted order and the tree does not rebalance itself, each new value becomes the next node in a one-sided chain. The height grows to O(n), and search, insertion, and deletion degrade to O(n). The structure still works; it no longer provides the height advantage. Select each build below to compare the two shapes from the same seven values.

<BstShapeTrace />

Balanced search trees such as AVL trees and red-black trees add rotations to keep the height bounded. A plain BST is worth studying first because it makes the ordering invariant and the cost of shape visible before those balancing mechanisms.

## Practice

In the [BST visualizer](../../playground/binary-search-trees/), load `50, 30, 70, 20, 40, 60, 80, 45`. Predict the level-order traversal, the predecessor of 50, and the successor of 60, then step through each operation. The [review questions](../../practice/binary-search-trees/) check your reasoning about the search paths and their costs.

## Sources

- [Algorithms, 4th Edition: Binary Search Trees](https://algs4.cs.princeton.edu/32bst/) — Robert Sedgewick and Kevin Wayne, Princeton.
- [Algorithms, 4th Edition: LevelOrder implementation](https://algs4.cs.princeton.edu/32bst/LevelOrder.java.html) — queue-based level-order traversal.
- [Open Data Structures: Binary Search Trees](https://opendatastructures.org/ods-python/6_2_BinarySearchTree_Unbala.html) — Pat Morin.
- [IIT Bombay: Binary Search Trees lecture](https://www.cse.iitb.ac.in/~akg/courses/2025-ds/lec-06-bst.pdf#page=24) — subtree and ancestor cases for successor lookup.
