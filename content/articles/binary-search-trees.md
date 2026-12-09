---
id: "binary-search-trees"
title: "Binary Search Trees: Ordering, Operations, and Tradeoffs"
description: "Understand how binary search trees organize values, support updates, and trade speed for shape."
pubDate: "December 9 2026"
learningOrder: 1
tags: ["Data Structures", "Algorithms", "Trees", "DSA", "Beginner"]
heroImage: "/article-illustrations/binary-search-tree.svg"
sources:
  - "https://algs4.cs.princeton.edu/32bst/"
  - "https://opendatastructures.org/ods-python/6_Binary_Search_Trees.html"
assetProvenance:
  source: "Original Stackwise illustration"
  license: "Original work"
  attribution: "Stackwise"
---

A binary search tree (BST) stores values in a shape that makes each comparison useful. For every node, values in the left subtree are smaller and values in the right subtree are larger. That ordering is an invariant: every operation must preserve it.

The structure is simple enough to draw, but its performance depends on its shape. A balanced tree can make a large search feel like a sequence of halving decisions. A tree built from already sorted input can collapse into a chain and lose that advantage.

## The ordering property

Consider a tree with 50 at the root, 30 on the left, and 70 on the right. A search for 42 compares with 50, moves left, then compares with 30 and moves right. Every comparison eliminates a subtree that cannot contain the value.

The rule applies to whole subtrees, not only immediate children. Every value below 30 must be less than 50, and every value below 70 must be greater than 50. This is why a local-looking insertion decision preserves a global invariant.

This module uses a unique-value policy: inserting a value already present in the tree leaves the tree unchanged. Other BST implementations may consistently place duplicates on one side or store a count, but the policy must be explicit.

## Insertion and search

Insertion and search follow the same comparison path. Start at the root. If the target equals the current value, the operation is done. If it is smaller, continue to the left child; if it is larger, continue to the right child. Insertion creates a node at the first empty child link.

```ts
function search(node: Node | null, target: number): Node | null {
  if (!node || node.value === target) return node
  return search(target < node.value ? node.left : node.right, target)
}
```

An empty tree is a valid starting state: its first inserted value becomes the root. A missing child during search means the value is absent. Neither case requires scanning unrelated branches.

## Deletion has three cases

Deleting a leaf is the smallest case: remove the parent’s link to it. If the node has one child, connect that child to the deleted node’s parent. Both changes preserve the values on each side of the parent.

The two-child case needs more care. Replace the deleted value with its inorder successor—the smallest value in its right subtree—then remove that successor from its original position. The successor has no left child, so its own deletion is reduced to the leaf or one-child case.

Deleting the root follows the same rules. The root reference changes when the root has zero or one child; with two children, the root keeps its node position while its value is replaced by the successor’s value.

## Traversals reveal different views

Depth-first traversals differ only in when they visit the current node:

- Inorder visits left, node, right. For a BST with unique values, it produces sorted values.
- Preorder visits node, left, right. It records a parent before its descendants.
- Postorder visits left, right, node. It processes descendants before their parent.

These orders are useful for different jobs. Inorder is a natural sorted readout. Preorder can serialize a tree while preserving parent-before-child structure. Postorder is useful when children must be processed before a parent is removed.

## Balanced and skewed shapes

The height of a tree—not only its node count—controls the cost of a comparison-based operation. A roughly balanced tree with n nodes has height close to log₂ n, so search, insertion, and deletion are typically O(log n). Traversing every node is always O(n).

If values arrive in sorted order and the tree does not rebalance itself, each new value may become the next node in a one-sided chain. The height becomes O(n), and search, insertion, and deletion degrade to O(n). The structure still works correctly; it simply no longer provides the hoped-for height advantage.

Balanced search trees such as AVL trees and red-black trees add rules and rotations to keep height bounded. A plain BST is valuable because it makes the ordering invariant and the cost of shape visible before those balancing mechanisms are introduced.

## Try the tree

Use the [BST visualizer](../../playground/binary-search-trees/) to insert, search, delete, and traverse values step by step. Then use the [review questions](../../practice/binary-search-trees/) to check whether you can predict the next comparison and explain the complexity tradeoff. The visualizer uses the same deterministic engine that validates its interactive insertion challenge.

## Sources

- [Algorithms, 4th Edition: Binary Search Trees](https://algs4.cs.princeton.edu/32bst/) — Robert Sedgewick and Kevin Wayne, Princeton.
- [Open Data Structures: Binary Search Trees](https://opendatastructures.org/ods-python/6_Binary_Search_Trees.html) — Pat Morin.
