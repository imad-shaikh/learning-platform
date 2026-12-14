---
name: stackwise-engine
description: Design, implement, or test deterministic Stackwise algorithms and simulation engines in TypeScript. Use for state transitions, execution frames, invariants, and engine correctness.
---

# Stackwise engine

Follow [AGENTS.md](../../../AGENTS.md). Work at the TypeScript engine boundary and use the closest existing implementation before adding new logic.

## Audit first

- Follow [the existing-example audit matrix](../../../docs/content-quality.md). Before adding engines, establish input, independently expected result, actual output, and reproducible test evidence for existing examples and edge cases. Passing existing tests does not establish full correctness.
- Load the relevant engine contract, closest test and exact task only. Use deterministic checks for repetitive cases; escalate nontrivial invariants and algorithm design to stronger reasoning.

## Compare implementations

- `lib/binary-search-tree/tree.ts` plans BST operations and validates insertion challenges. `lib/binary-search-tree/avl.ts` preserves node identities across rotations and separates finished state from intermediate frames.
- `lib/caching/cache.ts` models request events. `lib/load-balancing/simulation.ts` models elapsed simulated time across strategies. Choose the reference that matches the modeled behavior.
- Before writing new algorithm code, inspect relevant licensed implementations such as [TheAlgorithms/TypeScript](https://github.com/TheAlgorithms/TypeScript/tree/master/data_structures) or [JavaScript Algorithms' AVL example](https://github.com/trekhleb/javascript-algorithms/tree/master/src/data-structures/tree/avl-tree). Compare inputs, semantics, invariants, and complexity. Treat educational implementations as references and verify their behavior independently.
- Before adapting code, confirm the license for the specific file and revision. Keep required notices with the adapted code and record its source and changes. Use an original implementation when provenance or permission is unclear.

## Define state and frames

- Specify input validation, state transitions, ordering, tie-breaking, and failure outcomes. Make time and any random seed explicit so equivalent inputs replay the same behavior.
- Keep rules and challenge validation independent of React, wall-clock playback timers, and layout. Expose only the state and events the learner needs to inspect.
- Define explicit named workload limits for public interactive execution: finite valid inputs, bounded nodes/grid/requests/frames/steps/history or duration as appropriate. Enforce at the execution boundary as well as controls; stop cleanly with a meaningful result and reset, never hang or silently truncate relied-upon state. Preserve trusted offline/replay semantics. Test min/max, just-over-limit, invalid/non-finite input, repeated actions, reset/cancel and cleanup. See [workload policy](../../../docs/instructional-primitives-review.md#reference-lessons-and-workload-safety-2026-12-13) for proposed current limits. Client caps are reliability measures, not server security.
- Emit stable IDs and sufficient event data for a renderer to explain a step. Keep previous frames stable when a later operation runs. Identify valid transient states, such as an unbalanced tree between two rotations, separately from completed invariants.
- Reuse proven local types or operations where the semantics match. Combine models only when real callers demonstrate a shared need.

## Prove correctness

- Take [Matt Pocock's behavior-focused testing approach](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) one case at a time where useful. Assert the observable result and invariants at the engine boundary.
- Start with a reproducible trace and representative edge cases. Cover repeated updates and deterministic replay. Use a simple independent oracle when practical, as `tests/avl-tree-sequences.test.ts` does with a sorted set.
- Choose relevant tests such as `tests/avl-tree.test.ts`, `tests/caching.test.ts`, or `tests/simulation.test.ts`. Check frame consistency as well as final state. Separate the algorithm's time and space bounds from the cost of capturing a teaching trace.

Report the engine contract, limits, tests and references, and any frame assumptions a visualizer will need. Include a concise breaking-risk assessment: likelihood, impact, confidence (low/medium/high), specific failure mode, mitigation and evidence. Do not invent statistical probabilities; unresolved high-impact risk requires review.
