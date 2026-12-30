# Caching Practice reference

[Live Caching Practice](https://imad-shaikh.github.io/learning-platform/practice/caching/) was released in [PR #33](https://github.com/imad-shaikh/learning-platform/pull/33) at `0c5ef33`. [Pages public verification](https://github.com/imad-shaikh/learning-platform/actions/runs/51840727776) passed.

Run `pnpm dev` and open `/practice/caching/`. Production uses the approved Caching lesson and the exact Practice bank and blueprint recorded in [the publication registry](../../content/publication.ts). The internal draft export retains the original quiz for shared regression tests.

## Sessions and storage

The [blueprint](../../content/questions/caching-blueprint.ts) fixes 10 families and an 8-correct qualifying threshold. Users check all 10 answers in the same qualifying session. Practice completion stays recorded. Standard sessions prefer unseen items, then unassessed families, latest misses, and older evidence. A short unseen tail stays short. Timed assessment uses six distinct families with choice, numeric, and constructed responses. It records checked answers on submission or expiry. Review targets the latest missed item in each family.

The [module progress record](../../features/assessment/progress.ts) preserves `questionResults`, `challengeComplete`, and the existing key. It adds optional Learn and Practice milestones, separate untimed Practice and missed-review drafts, and history entries for newly checked answers. Older results carry no invented answer or timestamp. Any historical completion derived from challenge plus attempts can still be verified against the original six IDs. It does not establish a qualifying pass. The released Learn page had no persisted completion action, so Practice consolidation adds an explicit action at the end of the Caching lesson. A finished lesson requires Learn and its required Practice. Experiment is optional.

Each family contributes its latest checked result to the mastery estimate. The denominator is all families and assessed count is shown separately. Coverage counts unique attempted questions. Neither measure is a completion gate or a validated proficiency measure.

## Approved bank

The [approved bank](../../content/questions/caching-pilot.ts) has 52 questions across 20 families. The six original items come directly from [the canonical bank](../../content/questions/caching.ts), preserving prompts, options, keys, and IDs. The Exact LRU family includes a variant about a hit that fails to refresh recency followed by an update to an existing key and an insertion. [LRU verification](../../tests/unit/lru-get.test.ts)

| Objective | Qualifying families in blueprint order | Additional families |
| --- | --- | --- |
| Read and write paths | 1. Read ownership, 2. Write acknowledgment | Cache hit, cache miss, bypass |
| Eviction and capacity | 3. Exact LRU, 4. FIFO order, 5. LFU tie, 6. Capacity impact | LRU rule, capacity tradeoff, policy comparison, seeded replay, scan pollution |
| Performance | 7. Hit rate and mean latency, 8. Latency transfer | Measurement |
| Freshness | 9. Invalidation across write paths, 10. TTL tradeoff | Staleness |

The V5 handoff and HTML provided original draft wording and workflows. The implementation freezes keys as stable option IDs or numerical/ordered fields. The production engine runs only in verification. It is not needed to grade saved practice.

## Sources and review

- [Released Caching lesson](../../content/articles/caching-in-system-design.md) and [reference](caching-reference.md) define equal slots, exact LRU, and LFU within-residency counts with a recency tie-break.
- [AWS Reactive Systems on AWS, PDF page 19](https://docs.aws.amazon.com/pdfs/whitepapers/latest/reactive-systems-on-aws/reactive-systems-on-aws.pdf#page=19) supports read ownership and write strategy distinctions.
- [Azure Cache-Aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) supports expiry and invalidation after source updates.
- [Cornell CS 3410 cache replacement notes](https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html) support FIFO and LRU ordering rules. The lesson uses equal-slot application caches.
- [Redis key eviction](https://redis.io/docs/latest/develop/reference/eviction/) provides practical policy context. [OSTEP homework simulators](https://pages.cs.wisc.edu/~remzi/OSTEP/Homework/homework.html) provide an authoring pattern for deterministic variants. No external exercise wording, code, or visual assets are included.

Independent review of the original 51-question release solved the 30 choice keys and flagged unclear scan capacity, a TTL overstatement, two overly similar variants, and a mismatch between latency prompts and the fields graded. The approved bank incorporates those corrections. [Unit verification](../../tests/unit/practice-session.test.ts) checks reference anchors, migration, grading, selection, completion, and keys against the production cache engine and separately derived arithmetic. [Browser verification](../../tests/browser/caching-practice-pilot.spec.ts) covers the 7/10 and 8/10 flows, keyboard, resume, timed discard, browser Back and expiry, storage fallback, Learn completion, and phone layout.

## Interface reference

Practice uses the V5 back control, Previous and Check/Next positions, compact question facts, and a keyboard-accessible Review concept disclosure. Timed assessments hide that disclosure. The overview and library show the saved Practice milestone. The question navigator shows position and outcomes, and Answer history uses the same question, answer, and explanation layout as session results.

Separate reviewers rechecked the original 30 choice items and 21 numerical and ordered items. The numerical review used exact arithmetic and an independent timestamp/counter trace, then rechecked the converted facts. The choice review confirmed each key and explanation after clarifying full-cache capacity, removing answer cues from draft titles and prompts, and making the scan options parallel. The canonical six questions, stable IDs, and grading keys carry forward.

The final checks include an 8/10 pass followed by another incorrect answer, persistence through refresh, family diversity through bank exhaustion, and timed submission, expiration, and cancellation.
