---
name: stackwise-content
description: Create or revise Stackwise articles, Playground visualizers, Practice question banks, or complete Learn → Experiment → Practice modules. Use for educational content work in Stackwise.
---

# Stackwise content

Follow [AGENTS.md](../../../AGENTS.md) for engineering, delegation, and release rules. Use the [README contribution workflow](../../../README.md#contributing-learning-material) for file placement and registration. Apply only the sections relevant to the requested deliverable. An article can stand on its own. For a complete module, use common learning objectives across the article, visualizer, and bank.

## Choose a reference

Read the closest example and the schemas, implementation, or tests relevant to the change. Paths below are relative to the repository root.

- **Binary search trees** — `content/articles/binary-search-trees.md` shows slug-based identity, cited sources, and original illustration provenance. `lib/binary-search-tree/tree.ts` plans animation frames and validates insertion challenges from the same rules.
- **Caching** — `lib/caching/cache.ts` and `components/caching-playground.tsx` show a compact request-driven model. Trace a miss, a hit, and an eviction through the same engine.
- **Load balancing** — `lib/load-balancing/simulation.ts` and `components/load-balancing-playground.tsx` show how to compare routing strategies against the same workload with simulated time independent of playback.
- For question banks, read `content/questions/types.ts` and the closest bank in `content/questions/`. For related navigation, read `lib/modules.ts`.

## Research

- Write a few observable objectives, such as tracing an operation, explaining a tradeoff, or predicting what changes under a different workload. Identify prerequisites and likely misconceptions.
- Prefer standards, official engineering documentation, peer-reviewed work, or established textbooks and university materials. Check the source itself and verify claims, complexity bounds and their assumptions, worked examples, and answer keys. Distinguish simplifications in the simulator from behavior in real systems.

## Learn

- Start with a concrete problem. Explain the core rule or mental model, work through an example, then show where the model breaks down or a tradeoff changes. Keep code examples small enough to trace and verify their outputs.
- Use original technical illustrations where they explain a relationship or state change. Include useful alternative text, source links for technical claims, and provenance and licensing for assets. Match the manifest schema and preserve stable identities and URLs when revising existing content.

## Playground

- Choose an interaction that lets learners predict an outcome, change one condition, and see why the result differs. Provide a useful starting scenario and explain the transitions and final result in the workspace.
- Keep deterministic rules, simulated time, and challenge validation in a TypeScript engine independent of React. Let the interface render state or event frames and control playback. Reuse the shared visualizer workspace and controls where they fit, and add abstractions only when existing callers share a demonstrated need.
- Keep transitions readable in normal and edge states. Where animation applies, support accessible controls, useful paused and finished states, and reduced-motion behavior.

## Practice

- Vary the reasoning within the supported question format. Ask learners to predict a result, trace a state change, diagnose a misconception, or choose between tradeoffs. Use plausible distractors and one defensible answer under stated assumptions.
- Explain why the answer follows and address the main misconception. Check each answer against the article, credible sources, or a reproducible engine case as appropriate. Keep question and option IDs stable and reuse the shared quiz and local progress infrastructure.
- When expanding an existing question bank, verify that saved answers and challenge progress survive and learners who completed the original bank resume at the first new question.

## Integrate and verify

- Let the manifest discover ordinary articles. Use one module entry when connecting experiences, and let existing libraries and contextual navigation consume it. Add only links to experiences that exist. If a standalone visualizer needs discovery that the current registry cannot express, surface that gap without adding a placeholder quiz or a second registry.
- Verify the affected discovery, URLs, topic membership, metadata, and related links on the static export. Run focused engine tests for determinism, invariants, and edge cases. For Practice changes, check grading, completion, and progress after a refresh.
- Exercise the changed flow in a real browser. Inspect representative desktop and mobile renders in both themes, keyboard and focus behavior, and relevant active, paused, or error states. For visualizers, inspect clipping and overflow during meaningful operations. Follow AGENTS.md for release checks.
