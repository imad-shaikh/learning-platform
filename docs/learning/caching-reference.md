# Caching — approved reference module

Learn V3 and Experiment V8 are released. Practice is connected but its question-generation and presentation standards are the next milestone. Use the released implementation at `e64e307` as the durable reference.

- Learn: [release c2c72e2](https://github.com/imad-shaikh/learning-platform/commit/c2c72e21d6972d591a92422d8f15f50472d21df5), [CI](https://github.com/imad-shaikh/learning-platform/actions/runs/49401643681), [Pages](https://github.com/imad-shaikh/learning-platform/actions/runs/49401643722).
- Experiment: [release e64e307](https://github.com/imad-shaikh/learning-platform/commit/e64e307aa31a3ed09e0e6fec22ce791579ef0503), [CI](https://github.com/imad-shaikh/learning-platform/actions/runs/49453630629), [Pages](https://github.com/imad-shaikh/learning-platform/actions/runs/49453630735). The recorded release verification covered 24 public checks across three browsers. First-use learner feedback remains future work.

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

Use actual bank data when auditing Practice. Do not treat these examples as verification of the existing bank. Sources: [Microsoft cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside), [Redis eviction](https://redis.io/docs/latest/develop/reference/eviction/) (Redis approximates exact LRU). Keep source metadata internally and required credit near reused assets.

## Design references

Final standalone prototypes: `stkwise-caching-design-reference-v3.html` and `stkwise-caching-experiment-v8.html`. Store only these accepted HTML files under `docs/learning/references/` when available. The released implementation and final user-requested polish take precedence; never copy prototype JavaScript into the production engine.
