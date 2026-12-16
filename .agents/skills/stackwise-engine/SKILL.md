---
name: stackwise-engine
description: Design, implement, or test deterministic Stackwise algorithms and simulation engines in TypeScript. Use for state transitions, execution frames, invariants, and engine correctness.
---

# Stackwise engine

Follow [AGENTS.md](../../../AGENTS.md). Work at the TypeScript engine boundary and use the closest existing implementation before adding new logic.

## Audit first

- Follow [the existing-example audit matrix](../../../docs/learning/quality.md). Before adding engines, establish input, independently expected result, actual output, and reproducible test evidence for existing examples and edge cases. Passing existing tests does not establish full correctness.
- Load the relevant engine contract, closest test and exact task only. Use deterministic checks for repetitive cases; escalate nontrivial invariants and algorithm design to stronger reasoning.

## Compare implementations

- `features/simulations/binary-search-trees/engine/tree.ts` plans BST operations and validates insertion challenges. `features/simulations/binary-search-trees/engine/avl.ts` preserves node identities across rotations and separates finished state from intermediate frames.
- `features/simulations/caching/engine/cache.ts` models request events. `features/simulations/load-balancing/engine/simulation.ts` models elapsed simulated time across strategies. Choose the reference that matches the modeled behavior.
- Before writing new algorithm code, inspect relevant licensed implementations such as [TheAlgorithms/TypeScript](https://github.com/TheAlgorithms/TypeScript/tree/master/data_structures) or [JavaScript Algorithms' AVL example](https://github.com/trekhleb/javascript-algorithms/tree/master/src/data-structures/tree/avl-tree). Compare inputs, semantics, invariants, and complexity. Treat educational implementations as references and verify their behavior independently.
- Before adapting code, confirm the license for the specific file and revision. Keep required notices with the adapted code and record its source and changes. Use an original implementation when provenance or permission is unclear.

## Define state and frames

- Specify input validation, state transitions, ordering, tie-breaking, and failure outcomes. Make time and any random seed explicit so equivalent inputs replay the same behavior.
- Keep rules and challenge validation independent of React, wall-clock playback timers, and layout. Expose only the state and events the learner needs to inspect.
- Emit stable IDs and sufficient event data for a renderer to explain a step. Keep previous frames stable when a later operation runs. Identify valid transient states, such as an unbalanced tree between two rotations, separately from completed invariants.
- Reuse proven local types or operations where the semantics match. Combine models only when real callers demonstrate a shared need.

## Prove correctness

- Take [Matt Pocock's behavior-focused testing approach](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) one case at a time where useful. Assert the observable result and invariants at the engine boundary.
- Start with a reproducible trace and representative edge cases. Cover repeated updates and deterministic replay. Use a simple independent oracle when practical, as `tests/unit/avl-tree-sequences.test.ts` does with a sorted set.
- Choose relevant tests such as `tests/unit/avl-tree.test.ts`, `tests/unit/caching.test.ts`, or `tests/unit/simulation.test.ts`. Check frame consistency as well as final state. Separate the algorithm's time and space bounds from the cost of capturing a teaching trace.

Report the engine contract, tests and references, and any frame assumptions a visualizer will need.

Define finite input/workload limits at the engine or adapter boundary, not only in UI; test invalid and maximum inputs, repeated resets, cancellation and memory growth. Profile before changing data structures; distinguish modeled costs from execution and animation costs. For bounded staged workloads, validate at the planning boundary. Keep intermediate frames separate from finished metrics. Compare policies by replaying the exact completed inputs with only the policy changed. Read the [V8 model contract](../../../docs/engineering/decisions.md#caching-experiment-v8) and its hand-traced test before extending it.
