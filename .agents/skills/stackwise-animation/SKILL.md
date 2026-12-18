---
name: stackwise-animation
description: Build or verify embedded instructional animations, interactive diagrams and bounded step-by-step lesson traces.
---

# Stackwise animation

Follow [AGENTS](../../../AGENTS.md). **Inputs:** Learning objective, verified initial/action/final states, narration/captions, permitted controls, relevant lesson/component paths and target viewports.

1. Decide whether motion reveals reasoning better than a static diagram. If not, use a static equivalent. Sketch purposeful scenes (initial state → action → consequence), with independently verified expected frames; prediction only when useful.
2. Inspect existing rendering and trace code before building. Reuse `shared/ui/lesson-animation.tsx` for playback; inspect Caching `features/simulations/caching/lesson/strategy-traces.ts` and `caching-lesson-example.tsx` for selectable fixed traces and `caching-read-path.tsx` for directions/stages. Use [Caching V3](../../../docs/learning/caching-reference.md#learn-v3-authoring-conventions) as a reference, not a universal design.
3. Obtain deterministic frames from an existing engine, pure trace or verified static data. Use [engine](../stackwise-engine/SKILL.md) when computation changes. Reuse domain renderers (e.g. tree or matrix display if one exists); keep display data/highlights independent of lesson-specific sequencing, controls and math. Factor reusable domain UI only for evidenced recurring needs across lessons, animation, experiment or assessment; avoid speculative libraries.
4. Compose small embedded interaction with stable identities, clear captions, meaningful labels and restrained transitions. Start paused; provide clear step/play/pause/reset where playback applies, keep final state visible, and provide static explanation/reduced-motion equivalent. Keep simulated time separate from playback. Do not duplicate a configurable Playground; use [visualizer](../stackwise-visualizer/SKILL.md) for that.
5. Wire through the existing actual MDX component mapping; register new adapters only within approved engineering scope. Verify all selectable variants, intermediate/final frames, pause/replay/reset, rapid actions and cleanup as applicable. Inspect active and finished screenshots in narrow/wide layouts and both reading themes; check keyboard, accessible names, motion, clipping and overflow. Use closest browser tests (e.g. `tests/browser/avl-visualizer.spec.ts`, `tests/browser/publication.spec.ts`); profile measured render issues, not speculative optimizations.

**Deliver:** Component/adapter and trace fixture, reuse rationale, static equivalent, tested states/screenshots and limitations. Escalate unsupported domain infrastructure, incorrect frames, complex interaction or performance issues; no new framework or full experiment unless approved.
