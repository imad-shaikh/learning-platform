---
internalName: "015"
title: "Git Beyond the Basics: Branches, Merges, and Rebase"
description: "Understand how branches, merges, rebases, and focused commits support safer collaboration."
pubDate: "September 18 2026"
tags: ["Git", "SWE", "Beginner"]
---

Git stores project snapshots as commits. A branch is simply a movable label pointing at one of those commits, which makes branches a lightweight way to isolate work. A feature branch lets an experiment evolve without destabilizing `main`.

## Merging Work

A merge combines work from one branch into another. If no histories diverged, Git can fast-forward; otherwise it creates a merge commit that records both parents. Conflicts are not a Git failure. They mean two changes need a human decision about the final file.

## Rebasing Work

Rebase replays a branch's commits on a newer base, which can make a private feature branch easier to review. It also gives every replayed commit a new identity. The practical rule is simple: do not rebase commits other people may already be using.

Small commits with messages that explain intent make all of this easier. Commit a coherent change, test it, and use a pull request to review it. Merge and rebase are complementary tools; the right choice depends on whether preserving shared history or tidying private work matters more.
