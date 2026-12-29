---
id: "avl-trees"
title: "AVL Trees"
description: "Trace AVL insertions and deletions, predict rotations from balance factors, and compare their cost with an ordinary binary search tree."
pubDate: "December 11 2026"
learningOrder: 2
tags: ["Data Structures", "Algorithms", "Trees", "DSA"]
sources:
  - "https://courses.csail.mit.edu/6.006/spring11/rec/rec04.pdf"
  - "https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html"
---

Inserting `10, 20, 30` into a [plain BST](../binary-search-trees/) makes a chain, so finding 30 visits every node. An AVL tree keeps BST ordering and rotates to stay short.

<AvlRotationExample />

## Balance Factor

In an AVL tree, the two subtree heights differ by at most one at **every node**. An empty subtree has height 0 and a leaf has height 1.

```text
h(node) = 1 + max(h(L), h(R))
balance = h(L) − h(R)
```

`L` and `R` are the left and right subtrees. Positive is left-heavy and negative is right-heavy. A node at `+2` or `−2` needs a rotation.

## Rotations

Walk up from the edit. At an unbalanced node, check its heavy side, then that child’s lean.

| Case | Heavy side and child lean | Repair | Insertion example |
| --- | --- | --- | --- |
| LL | Left, child leans left or is even | Rotate right at the unbalanced node | `30, 20, 10` |
| RR | Right, child leans right or is even | Rotate left at the unbalanced node | `10, 20, 30` |
| LR | Left, child leans right | Rotate left at its left child, then right at the node | `30, 10, 20` |
| RL | Right, child leans left | Rotate right at its right child, then left at the node | `10, 30, 20` |

A right rotation at 40 keeps the inorder sequence `10, 20, 30, 40`.

<AvlRightRotationDiagram />

## Insertion

Inserting 20 below 10 leaves 30 at `+2` and 10 at `−1`, an LR bend. Rotate left at 10, then right at 30.

<AvlDoubleRotationDiagram />

After an insertion, repairing the lowest unbalanced node restores its old height. No ancestor needs another rotation.

## Deletion

Delete as in a BST, then check heights back to the root. Unlike insertion:

- A heavy child with balance `0` takes a single rotation.
- A repair can shorten the subtree, so a higher node may need its own.

<AvlDeletionTrace />

## Time Complexity

| Worst case | Plain BST | AVL tree |
| --- | --- | --- |
| Height | `O(n)` | `O(log n)` |
| Search, insert, delete | `O(n)` | `O(log n)` |
| Rotations per insert | None | One single or double |
| Rotations per delete | None | `O(log n)` |
| Extra data per node | None | Height |
| Visit all keys | `O(n)` | `O(n)` |

AVL trees pay for short search paths with stored heights and rotation work. A plain BST is simpler when its insertion order keeps it shallow.

<span id="try-it-in-stackwise" />

## Sources

- [MIT 6.006: AVL Trees](https://courses.csail.mit.edu/6.006/spring11/rec/rec04.pdf) — height bound, rotations, and ancestor checks after deletion.
- [OpenDSA: The AVL Tree](https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html) — the four rotation cases and maintaining the AVL invariant.
