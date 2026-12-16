---
name: stackwise-visualizer
description: Build or refine a Stackwise Playground or embedded visualizer. Use for interactive rendering, animation playback, learner challenges, and responsive and accessible simulator controls.
---

# Stackwise visualizer

Follow [AGENTS.md](../../../AGENTS.md). Start with the existing engine contract and shared workspace.

## Audit first

- Follow [the existing-example audit matrix](../../../docs/learning/quality.md). Test existing rendered operations and educational examples before adding new visualizers. Compare the display, inspector and challenge outcomes with independently verified engine results; observe learner confusion during the usability pilot.
- Load only the relevant workspace, engine contract and tests. Keep the approved shared header and existing capabilities. Escalate complex interactions; do not generate extra visualizers merely to match a lesson count.

## Reuse the closest surface

- Use `features/playground/visualizer-workspace.tsx` for the shared header, navigator, and layout. Inspect `features/simulations/binary-search-trees/playground/binary-search-tree-playground.tsx` and `features/simulations/binary-search-trees/playground/bst-tree-diagram.tsx` for stable-node playback and challenge focus.
- Use `features/simulations/caching/playground/caching-playground.tsx` for request-driven feedback or `features/simulations/load-balancing/playground/load-balancing-playground.tsx` for pacing a simulation independently of modeled time.
- Before writing new rendering or playback code, compare relevant licensed implementations. [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer) separates recorded commands from rendering. [OpenDSA](https://github.com/OpenDSA/OpenDSA) demonstrates explanations alongside visible state changes. Reuse the method without adopting a new framework. Check the exact license and preserve required notices for any code or asset adapted.

## Design the interaction

- Give learners a useful starting scenario. Let them predict, change one condition, and see why the outcome changes. Explain significant transitions and keep finished results visible.
- Render engine state or frames. Preserve stable identity across meaningful moves. Keep layout, playback speeds, and accessibility presentation in the UI. Use the engine for challenge answers, simulated time, and acceptance of operations.
- Reuse existing configuration, playback, and challenge controls. Make cancellation, reset, and mode-switch behavior predictable. Where animations apply, support pause and step, make the next action clear after completion, and preserve explanations with reduced motion.
- Pair color with labels or a distinct shape for meaningful states such as the active pivot, an invalid action, or completion.
- Wire to the existing module via `content/modules.ts` where appropriate. A standalone visualizer can surface a real registry limitation without inventing a question bank or another registry.

## Verify rendered behavior

- Use `tests/browser/visualizer-layout.spec.ts` for layout bounds and `tests/browser/avl-visualizer.spec.ts` for individual rotations and reduced motion. Check normal and edge states, active, paused, and completed operations, and challenges where applicable.
- Inspect desktop and narrow mobile renders, including both reading themes on lesson embeds. Check actual clipping and overflow during operations, including with shared navigation open and closed. Use the engine's real frames for animation checks.
- Verify keyboard focus and operation of controls, labels and live feedback, and reduced motion. Review affected visual differences against the static export before updating baselines.

For the homepage, exercise taps and trusted vertical drags starting on controls, the grid and quiz. Check rapid reversals, limits and swipe interruptions against the final position and counter. Profile geometry reads and frame work on the same viewport before and after a change. Verify Safari toolbar changes and perceived smoothness separately on a phone.

Report the tested interactions and representative rendered states, including limits of any checks.

Use [released Caching V8](../../../docs/learning/caching-reference.md) as a request-workstation reference, not a mandatory layout for every domain. Keep visualization primary and nodes stable; show correct actor topology, direction, stages and acknowledgments. Keep orthogonal configuration choices independent when semantics allow. Align metric labels/values and form fields. Where animated, use Slow/Normal/Fast with Normal default; speed affects presentation only. Compare exact completed workloads with other conditions fixed, without mutating active state; hide stale results. Keep essential outcomes, stage feedback and warnings visible. Put supplementary assumptions in accessible info disclosures; remove filler, repeated explanations and text explaining obvious controls. Supply routine authors the accepted reference, engine contract, expected trace and target responsive states; inspect active, paused and completed renders before updating baselines.

- Use a standard counterclockwise SVG arrow for Reset and retain the text label. Information tooltips open on hover or focus. Clicking pins or unpins them. An outside click or Escape dismisses them without moving focus.
