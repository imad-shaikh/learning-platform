# Caching reference lesson — publication candidate

The user approved this prototype as the first reference lesson. This authorizes faithful implementation, not mass expansion or release before verification. The live site still serves the legacy revision. The development candidate pins the implemented reference lesson’s exact source revision. The interactive HTML prototype is saved in the project user's ChatGPT Library as `stkwise-caching-reference-prototype.html`. It uses the approved Learn design as a visual reference. The prototype is standalone: its small local cache model illustrates the interaction contract; production should use the existing deterministic cache engine and reusable LessonAnimation instead of copying a second engine or its stylesheet.

## Backward design

Audience: beginning system-design learners who understand keys, database lookups and arithmetic averages. Goals: trace exact LRU, calculate hit rate and mean modeled latency, distinguish eviction from stale data. Assessment first: new sequence X,Y,Z,Y,X, capacity 2, hit 5 ms/miss 80 ms total, empty initial state. Learner enters final order (MRU first), hit rate, evictions, mean latency without seeing solution. Key: [X,Y], 20%, 2, 65 ms. Show field-specific feedback and an optional worked solution, not just correct/incorrect.

## Instruction sequence

1. Motivation: fictional online shop with repeated product reads. Step through bypass, first cache miss, repeated cache hit with explicit read paths, fixed costs and database read count.
2. Define exact LRU and model assumptions (equal-size keys, every miss inserts, no concurrency or expiry). Guide A,B,A, then request a prediction before revealing C and B's eviction. Optional hint contrasts most recent access with insertion order.
3. Calculate 1/4 = 25% hit rate, (5 + 3*80)/4 = 61.25 ms.
4. Compare A,B,A,C,B at capacity 2 (1 hit, 2 evictions, 65 ms mean) and 3 (2 hits, 0 evictions, 50 ms mean). Ask for prediction first. Link to the full existing experiment for unrestricted inputs.
5. Freshness example: price $20 cached, database now $25, no expiry/invalidation; a hit still returns $20. TTL/invalidation discussion, not a new engine feature.
6. Independent transfer task above. Keep retrieval in Practice and use an equivalent fresh task later if a learner is available for follow-up.

Technical sources: [Microsoft cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside), [Redis key eviction](https://redis.io/docs/latest/develop/reference/eviction/) (Redis LRU approximates the exact policy taught here). Use original diagrams and examples; retain attribution. See [instructional design pilot](content-quality.md#instructional-design-pilot).

## Evidence and limitations

Standalone prototype interaction checks passed in Chromium: three read scenes, mandatory prediction before fourth worked trace step, hint and reset, exact trace/experiment metrics, stale price feedback, independent answer validation (correct and incorrect), mobile disclosure, and twelve viewport/theme combinations (320/390/768/1024/1440/1920 in both themes) without horizontal overflow or script errors. Chromium was fed the HTML content directly because file/HTTP navigation in the test environment was blocked. Desktop screenshot inspected. This is not production cross-browser/accessibility or learner validation; prototype does not persist progress, its local navigation is illustrative, and the sample sidebar ordering is not a curriculum decision.

## Integration gate

Prototype review passed (user: caching lesson lgtm). Implement the approved-only publication policy together with this pilot; retain existing caching route 019, module identity, question IDs and semantic meaning, progress compatibility, canonical reference anchors (or explicitly update mappings) and source metadata. Keep existing question bank; assess whether a reusable typed answer exercise is justified, with a static self-check fallback if needed. Reuse existing simulation logic and approved Learn rails; no general redesign. The candidate implements the recorded scenarios and exact outputs using the cache engine and shared lesson playback. The original HTML file was not available for side-by-side comparison. Verify rendered controls, references, layout, and release CI before deploying. Use friend feedback when available; no mass content expansion, additional lesson publishing or automatic mastery claim.

The revised candidate defines cache-aside, metrics, capacity and freshness from first principles, then compares FIFO, exact LRU, LFU and seeded Random with the same request trace. The lesson and Playground share the app-mediated diagram, and short predictions use the shared inline question. The static preview follows the policy comparison. The independent activity stays separate. The development registry pins this source for verification. Production release requires rendered approval.

The presentation review adds native display MathML, a shared worked-example inset, and labeled short predictions. A caching-specific selector uses the existing engine and native disclosures. There is no shared policy-comparison component; extract one only if another lesson needs the same interaction.

The approved V3 HTML defines the lesson typography, inline numbered examples, prominent simulator preview, and bidirectional formula navigation. The inline comparison uses each mode’s fixed default trace with the shared playback controls. The four traces model read/write ownership and acknowledgment order. The fully configurable eviction experiment remains in Playground. Display equations, Formula Review and the topic reference share structured records included in the lesson’s revision digest for exact publication approval. The production navigation, assessment and additional lesson sections remain in place.
