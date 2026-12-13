---
id: "avl-trees"
title: "AVL Trees: How Rotations Keep Search Fast"
description: "Trace AVL insertions and deletions, predict rotations from balance factors, and compare their cost with an ordinary binary search tree."
pubDate: "December 11 2026"
learningOrder: 2
tags: ["Data Structures", "Algorithms", "Trees", "DSA"]
heroImage: "/article-illustrations/avl-right-rotation.svg"
sources:
  - "https://courses.csail.mit.edu/6.006/spring11/rec/rec04.pdf"
  - "https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html"
assetProvenance:
  source: "Original Stackwise rotation diagrams"
  license: "Original work"
  attribution: "Stackwise"
---

## Why balance matters

Insert `10, 20, 30` into an [ordinary binary search tree](../binary-search-trees/) and you get a chain leaning right. Searching for 30 visits all three nodes. An AVL tree follows the same ordering rule and rotates when the tree becomes too unbalanced.

Which node should become the root so both subtrees have the same height? Predict it, then step through the rotation.

<AvlRotationExample />

## Read the balance factor

An AVL tree is a BST with an extra invariant: at **every node**, the left and right subtree heights differ by at most one. Stackwise counts an empty subtree as height 0 and a leaf as height 1.

```text
height(node) = 1 + max(height(left), height(right))
balance(node) = height(left) − height(right)
```

A positive factor means left-heavy. A negative factor means right-heavy. A node with a height-2 left subtree and a height-1 right subtree has height 3 and balance +1. It needs no rotation. After a single insertion or deletion in a valid AVL tree, the first factor to fall outside `−1, 0, +1` is `+2` or `−2`.

## Predict the rotation

Walk upward from the edit. At an unbalanced node, identify its heavy side, then check which way that child leans. The case names describe those two directions. The rotation notation describes which node to move and in which direction.

| Case | Heavy side and child lean | Repair | Insertion example |
| --- | --- | --- | --- |
| LL | Left, child leans left or is even | Rotate right at the unbalanced node | `30, 20, 10` |
| RR | Right, child leans right or is even | Rotate left at the unbalanced node | `10, 20, 30` |
| LR | Left, child leans right | Rotate left at its left child, then right at the node | `30, 10, 20` |
| RL | Right, child leans left | Rotate right at its right child, then left at the node | `10, 30, 20` |

This diagram shows a right rotation at 40. Node 20 moves up. Its former right child, 30, becomes the left child of 40. That middle subtree changes parent, but its keys still lie between 20 and 40. The inorder sequence stays `10, 20, 30, 40`.

![Node 20 moves up after a right rotation at 40. Node 30 moves from the right of 20 to the left of 40.](/article-illustrations/avl-right-rotation.svg)

## Insertion: trace a double rotation

Start with 30 at the root and 10 as its left child. Inserting 20 puts it to the right of 10. Update heights upward: 10 has balance −1 and 30 has balance +2. This is LR, so first rotate left at 10 to line up the subtree. Then rotate right at 30. Node 20 becomes the root with children 10 and 30.

![Inserting 20 under 10 creates a left-right bend. A left rotation at 10 lifts 20 inside the left subtree. A right rotation at 30 lifts 20 to the root, with 10 and 30 as its children.](/article-illustrations/avl-double-rotation.svg)

Fix the lowest unbalanced ancestor first. After insertion, that single or double rotation restores the subtree to its pre-insertion height, so a higher ancestor needs no further rotation. The visualizer shows a double rotation as two steps so you can inspect what each one changes. After the first rotation in this example, 30 is still left-heavy by 2. The second rotation finishes the repair.

## Deletion: a balanced child can still cause a rotation

First delete as you would in a BST. Unlink a leaf or reconnect its only child. For a node with two children, move its inorder successor into place and reconnect any child at the successor’s old position. Then update heights starting at the removed link and work back up.

Try `40, 20, 50, 10, 30`, then delete 50. Node 40 has balance +2 because its right subtree is now empty. Its left child, 20, has balance 0. A single right rotation repairs it, as in the earlier right-rotation diagram. An even child on the heavy side takes the single-rotation case here.

Deletion can shrink a subtree that has just been repaired, so keep checking its ancestors. For a two-level example, load `4, 6, 5, 8, 2, 10, 12, 7, 3, 1, 9, 11` and delete 4. The engine first rotates right at 3 to lift 2. The shorter left subtree then makes 5 too right-heavy, so a left rotation at 5 lifts 8 to the root.

## Complexity and tradeoffs

Search, insert, and delete follow paths whose length depends on the tree’s height. An ordinary BST can have logarithmic height, but an unlucky insertion order can give it linear height. AVL balance guarantees height `O(log n)` and therefore `O(log n)` worst-case search, insertion, and deletion. A single rotation rewires a constant number of links. Deletion can require rotations at several levels, still along one path.

AVL nodes in Stackwise cache their height so checking a balance factor takes constant time. That metadata and the work of rebalancing are the cost of the guarantee. If a plain BST stays shallow and worst-case latency matters less, the plain tree is simpler. Either way, visiting all keys takes `O(n)` time. The visualizer also records frames for teaching. The complexity bounds describe the tree operations themselves.

<span id="try-it-in-stackwise" />

Open the [shared visualizer in AVL mode](../../playground/binary-search-trees/?tree=avl), pick a rotation preset, and predict which node moves up before pressing **Run insert**. Pause and step through any double rotation. Switch to **Standard BST** and run the same insertion again. Switching modes reloads the starting values, so you can compare the same sequence.

Use the [shared tree question bank](../../practice/binary-search-trees/) to trace rotations and deletions. If you completed the BST questions earlier, the review resumes at the first unanswered AVL question.

## Sources

- [MIT 6.006: AVL Trees](https://courses.csail.mit.edu/6.006/spring11/rec/rec04.pdf) — height bound, rotations, and ancestor checks after deletion.
- [OpenDSA: The AVL Tree](https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html) — the four rotation cases and maintaining the AVL invariant.
