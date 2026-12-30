# Caching — approved reference module

Caching is the approved reference across Learn, Experiment, and Practice. Each surface has its own release and verification record.

- Learn: [release c2c72e2](https://github.com/imad-shaikh/learning-platform/commit/c2c72e21d6972d591a92422d8f15f50472d21df5), [CI](https://github.com/imad-shaikh/learning-platform/actions/runs/49401643681), [Pages](https://github.com/imad-shaikh/learning-platform/actions/runs/49401643722).
- Experiment: [release e64e307](https://github.com/imad-shaikh/learning-platform/commit/e64e307aa31a3ed09e0e6fec22ce791579ef0503), [CI](https://github.com/imad-shaikh/learning-platform/actions/runs/49453630629), [Pages](https://github.com/imad-shaikh/learning-platform/actions/runs/49453630735). The recorded release verification covered 24 public checks across three browsers. First-use learner feedback remains future work.

- Practice: [release 0c5ef33](https://github.com/imad-shaikh/learning-platform/commit/0c5ef339d77dc2be3e16c4d6874f952ee74f81c6), [Pages and public verification](https://github.com/imad-shaikh/learning-platform/actions/runs/51840727776), and [reference bank and session contract](caching-practice.md).

## Reference paths

- `content/articles/caching-in-system-design.md`, lesson 019; [live lesson](https://imad-shaikh.github.io/learning-platform/learn/019/).
- `features/simulations/caching/playground/caching-playground.tsx` and the pure engine in `features/simulations/caching/engine/cache.ts` and `features/simulations/caching/engine/experiment.ts`; [live experiment](https://imad-shaikh.github.io/learning-platform/playground/caching/).
- Lesson views and deterministic traces live in `features/simulations/caching/lesson/`. Learn and Practice register the required MDX components at their route entry points.
- `content/questions/caching.ts`, `tests/unit/cache-experiment.test.ts`, `tests/browser/publication.spec.ts`.
- [Lesson skill](../../.agents/skills/stackwise-lesson/SKILL.md), [visualizer skill](../../.agents/skills/stackwise-visualizer/SKILL.md), [engine contract](../engineering/decisions.md#caching-experiment-v8). Preserve stable IDs, anchors and progress.

## Independently traceable objectives

Audience: beginning systems learners with keys, database lookups and arithmetic averages. Teach cache-aside/read-through, write-through/write-behind, FIFO/LRU/LFU/seeded Random, capacity, hit rate, mean modeled read latency and freshness.

Exact LRU, initially empty, 5 ms hit and 80 ms total miss:
- A,B,A,C at capacity 2: 1 hit, 1 eviction, 25%, 61.25 ms; final [C,A] (MRU first).
- A,B,A,C,B at capacity 2: 1 hit, 2 evictions, 20%, 65 ms; capacity 3: 2 hits, 0 evictions, 40%, 50 ms.
- Transfer task X,Y,Z,Y,X at capacity 2: final [X,Y], 20%, 2 evictions, 65 ms.
- A stale cache can return $20 after a database update to $25. TTL/invalidation are conceptual, not simulated.

The guided `get(key)` activity follows the LRU worked example. At capacity two, `get(A)` followed by `put(C)` evicts B when the hit refreshes A, or A when the refresh is skipped. The Practice variant checks the same rule with an intervening write to a resident key. [LRU verification](../../tests/unit/lru-get.test.ts)

Audit exact items using the [approved Practice bank and verification record](caching-practice.md). Sources: [Microsoft cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside), [Redis eviction](https://redis.io/docs/latest/develop/reference/eviction/) (Redis approximates exact LRU). Keep source metadata internally and required credit near reused assets.

## Design references

Final standalone prototypes: `stkwise-caching-design-reference-v3.html` and `stkwise-caching-experiment-v8.html`. Store only these accepted HTML files under `docs/learning/references/` when available. The released implementation and final user-requested polish take precedence; never copy prototype JavaScript into the production engine.

## Learn V3 authoring conventions

Preserve the accepted lesson, not a fixed template for other subjects.

- Serif reading text, sans-serif UI, existing tokens, restrained tables and bounded reading measure. Avoid decorative cards, visible dates, forced headings and learner-facing reference sections; retain source metadata and required visible asset credits.
- Use unboxed display equations and significant substitutions. Define symbols, units and domains adjacent to them; distinguish ratios from percentages. Reuse stable-ID records in `content/formulas.ts` for displayed lesson formulas, final Formula Review and topic Formula Reference (grouped by lesson and original anchor, with return navigation). The current renderer handles fraction-oriented expressions, not arbitrary math; unsupported notation needs a separate approved extension.
- Shared `LessonWorkedExample` (neutral numbered examples), `LessonSolution` and `LessonActivity` live in `features/learn/lesson-insets.tsx`. Use descriptive subordinate titles excluded from TOC, unboxed or restrained examples, and Consider/Question labels only where helpful. The Caching strategy, formula and transfer adapters under `features/simulations/caching/lesson/` are registered at specific route entry points; inspect the actual MDX mapping before reuse. Shared `LessonAnimation` owns playback, not the calculation. Use `InlineQuestion` for useful short checks; preserve retry, feedback, focus and progress. Reserve red/green plus text for answer outcomes. For substantial activities align inputs and feedback in two columns when appropriate, one on narrow screens.
- Label actor, direction, ownership and state. Selectable strategy traces use accurate fixed starting states; pseudocode disclosure where needed. Keep broader adjustable experiments in Playground. Distinguish conceptual behavior from simulated behavior, and playback from simulated time. Place a prominent clickable actual experiment preview near the relevant concepts.
- Keep topic rail, TOC hierarchy and anchors; examples stay out of TOC. Large screens use three columns, 701–1100px retain topic rail with collapsed Contents overlay, mobile uses collapsed navigation; muted right-aligned borderless Contents trigger. These are existing Learn presentation conventions, not instructions to redesign the shell.

## Experiment V8 conventions

Use the released request workstation as a reference. Read the [engine contract](../engineering/decisions.md#caching-experiment-v8); verify all 16 combinations, acknowledged stages and correct actor topology/direction.

- Keep the visualization primary, nodes stable, configuration choices independent when semantics allow, and labels/values and fields aligned. Show essential outcome, stage feedback and warnings; put supplementary assumptions in accessible information disclosures, not repeated text explaining obvious controls.
- Slow/Normal/Fast (Normal default) affect presentation only. Compare exact completed workloads with only the intended variable changed, without modifying active state. Hide stale results. Preserve reset/cancel and bounded workloads; test real active, paused and completed renders.
- Reset uses the standard counterclockwise SVG arrow with text. Info tooltips open on hover/focus, click pins/unpins, outside click or Escape dismisses without moving focus. For new domains use only the controls and states that serve the learning objective.
