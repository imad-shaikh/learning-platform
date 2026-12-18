---
name: stackwise-visualizer
description: Build or verify a configurable stkwise Playground experiment and its workspace, controls, rendering and challenge behavior.
---

# Stackwise visualizer

Follow [AGENTS](../../../AGENTS.md). **Inputs:** Approved exploratory learning objective, verified engine contract/fixtures, adjustable inputs/limits, expected outcomes, target states and responsive reference.

1. Confirm a configurable experiment benefits the objective. For a bounded embedded illustration use [animation](../stackwise-animation/SKILL.md) instead. Use [engine](../stackwise-engine/SKILL.md) only if computational rules or frames change; never invent outcomes in the UI.
2. Inspect `features/playground/visualizer-workspace.tsx`, existing controls and domain views. Choose nearest reference: [Caching V8](../../../docs/learning/caching-reference.md#experiment-v8-conventions) for requests/comparison, BST `features/simulations/binary-search-trees/playground/` for stable nodes/challenge focus, load-balancing `features/simulations/load-balancing/playground/` for time separation. Reuse domain rendering across surfaces when semantics match; factor only demonstrated common needs, separate rendering from engine and lesson behavior.
3. Design a useful default scenario, learner-adjustable conditions and visible consequences. Render real state/frames; keep controls, explanatory transitions, speed and layout in UI, simulated time/answers in engine. Make reset, cancellation, mode switch, paused/completed states predictable. Keep meaningful states labeled (not color alone), support keyboard and reduced motion, avoid clutter and unnecessary controls. Follow applicable V8 conventions, not its exact topology for unrelated domains.
4. Use shared workspace/header/navigator and existing module/progress structure; link only actual approved experiences via `content/modules.ts` where appropriate. Do not invent a bank or registry to link a standalone experiment. Preserve stable routes and IDs.
5. Run relevant engine and browser cases: `tests/browser/visualizer-layout.spec.ts`, `avl-visualizer.spec.ts`, `workstation.spec.ts` or nearest feature tests. Compare rendered active/paused/completed and comparison/challenge states with independent fixtures; verify invalid/limit/reset cases, stale results, rapid actions, focus/labels and reduced motion. Inspect desktop/narrow mobile bounds with navigator open/closed; review screenshots before changing baselines. Profile actual performance regressions using comparable inputs; do not infer phone smoothness from desktop alone.

**Deliver:** Working experiment, reused components, scenario and verified states, screenshots and test results, limitations and blockers. Escalate missing engine capabilities, unapproved scope, substantial interaction/architecture change or unresolved correctness/accessibility/performance.
