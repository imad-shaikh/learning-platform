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

## The ordering property

Consider a tree with 50 at the root, 30 on the left, and 70 on the right. A search for 42 compares with 50, moves left, then compares with 30 and moves right. Every comparison eliminates a subtree that cannot contain the value.

The rule applies to whole subtrees, not only immediate children. Every value below 30 must be less than 50, and every value below 70 must be greater than 50. This is why a local-looking insertion decision preserves a global invariant.

<BstOrderingTrace />

This module uses a unique-value policy: inserting a value already present in the tree leaves the tree unchanged. The Playground checks capacity before insertion and requires unique keys when loading a list. Other BST implementations may consistently place duplicates on one side or store a count, but the policy must be explicit.

## Insertion and search

Insertion and search follow the same comparison path. Start at the root. If the target equals the current value, the operation is done. If it is smaller, continue to the left child; if it is larger, continue to the right child. Insertion creates a node at the first empty child link.

```ts
function search(node: Node | null, target: number): Node | null {
  if (!node || node.value === target) return node
  return search(target < node.value ? node.left : node.right, target)
}
```

An empty tree is a valid starting state: its first inserted value becomes the root. A missing child during search means the value is absent. Neither case requires scanning unrelated branches.

<BstSearchInsertTrace />

## Deletion has three cases

Deleting a leaf is the smallest case: remove the parent’s link to it. If the node has one child, connect that child to the deleted node’s parent. Both changes preserve the values on each side of the parent.

The two-child case needs more care. Replace the deleted value with its inorder successor—the smallest value in its right subtree—then remove that successor from its original position. The animation shows the copy before the unlink. The repeated key is temporary, and strict ordering returns when the unlink is complete. The successor has no left child, so its own deletion is reduced to the leaf or one-child case.

Deleting the root follows the same rules. The root reference changes when the root has zero or one child; with two children, the root keeps its node position while its value is replaced by the successor’s value.

<BstDeletionTrace />

## Traversals reveal different views

Depth-first traversals differ only in when they visit the current node:

- Inorder visits left, node, right. For a BST with unique values, it produces sorted values.
- Preorder visits node, left, right. It records a parent before its descendants.
- Postorder visits left, right, node. It processes descendants before their parent.

These orders are useful for different jobs. Inorder is a natural sorted readout. Preorder can serialize a tree while preserving parent-before-child structure. Postorder is useful when children must be processed before a parent is removed.

## Level-order traversal with a queue

Breadth-first search (BFS), also called level-order traversal for a tree, visits every node one level at a time. A first-in, first-out (FIFO) queue keeps the frontier in that order: enqueue the root, then repeatedly remove the front node, visit it, and enqueue its left child before its right child. Children join behind nodes already waiting, so every level is completed before the next. Left-before-right makes the order deterministic within each level.

Use this tree for the examples below. The extra 45 is the right child of 40:

```text
             50
           /    \
         30      70
        /  \    /  \
      20   40  60   80
             \
             45
```

Starting with `[50]`, removing 50 and adding its children gives `[30, 70]`. Removing 30 and adding 20 then 40 gives `[70, 20, 40]`. Continuing in the same way visits `50, 30, 70, 20, 40, 60, 80, 45`. An empty tree produces an empty traversal.

The animation below steps through all four orders on one tree. Watch where each order places the node relative to its subtrees.

<BstTraversalTrace />

The traversal visits each of the n nodes once, so it takes O(n) time. The queue can contain nodes from two adjacent levels, so it uses O(w) auxiliary space, where w is the maximum width of any level. Collecting all output values takes O(n) additional space. The visualizer processes one level at a time in the same order and records snapshots to show the visits. Copying the full tree for each visit adds quadratic time and storage to that recording. The traversal itself still takes linear time.

## Minimum and maximum

The BST ordering invariant gives a direct route to either extreme. Follow left-child links from the root to find the minimum. Follow right-child links to find the maximum. In the example, these paths end at 20 and 80. Each lookup takes O(h) time for a tree of height h and O(1) working space when performed iteratively. An empty tree has neither a minimum nor a maximum.

## Predecessor and successor of an existing key

The inorder predecessor of a key is the greatest key smaller than it; its successor is the least key greater than it. These are neighbors in sorted order. First locate the key and confirm it exists. For a present node with a left subtree, its predecessor is the maximum of that subtree (follow right links); with a right subtree, its successor is the minimum of that subtree (follow left links). For 50, those subtree routes give predecessor 45 and successor 60.

If the relevant subtree is empty, use a candidate from the search path. When searching for a successor, save the current node each time the search turns left. Its key is larger than the target, and later candidates are closer. For a predecessor, save the node each time the search turns right. The search for 60 saves 70 when turning left from it. Since 60 has no right child, its successor is 70. Likewise, 40 has no left child and its predecessor is 30. The search and any descent into a child subtree take O(h) time together.

The visualizer requires a present key for these operations. A present minimum has no predecessor, and a present maximum has no successor. For an absent query, a *floor* or *ceiling* operation answers a related question by returning the greatest key at most the query or the least key at least the query, when one exists.

## Balanced and skewed shapes

The height of a tree—not only its node count—controls the cost of a comparison-based operation. A roughly balanced tree with n nodes has height close to log₂ n, so search, insertion, and deletion are typically O(log n). Traversing every node is always O(n).

If values arrive in sorted order and the tree does not rebalance itself, each new value may become the next node in a one-sided chain. The height becomes O(n), and search, insertion, and deletion degrade to O(n). The structure still works correctly; it simply no longer provides the hoped-for height advantage.

<BstShapeTrace />

Balanced search trees such as AVL trees and red-black trees add rules and rotations to keep height bounded. A plain BST is valuable because it makes the ordering invariant and the cost of shape visible before those balancing mechanisms are introduced.

## Try the tree

In the [BST visualizer](../../playground/binary-search-trees/), load `50, 30, 70, 20, 40, 60, 80, 45` to recreate the example. Predict the level-order traversal, the predecessor of 50, and the successor of 60, then step through each operation. Use the [review questions](../../practice/binary-search-trees/) to check your reasoning about the paths and their costs.

## Sources

- [Algorithms, 4th Edition: Binary Search Trees](https://algs4.cs.princeton.edu/32bst/) — Robert Sedgewick and Kevin Wayne, Princeton.
- [Algorithms, 4th Edition: LevelOrder implementation](https://algs4.cs.princeton.edu/32bst/LevelOrder.java.html) — queue-based level-order traversal.
- [Open Data Structures: Binary Search Trees](https://opendatastructures.org/ods-python/6_2_BinarySearchTree_Unbala.html) — Pat Morin.
- [IIT Bombay: Binary Search Trees lecture](https://www.cse.iitb.ac.in/~akg/courses/2025-ds/lec-06-bst.pdf#page=24) — subtree and ancestor cases for successor lookup.
