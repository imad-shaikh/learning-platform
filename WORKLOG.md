# Worklog

Future work only. Completed evidence lives in [COMPLETED.md](COMPLETED.md); active scope in [NOW.md](NOW.md).

## Consolidation, then multiplayer

1. **Practice:** audit Caching bank and rendered assessment. Map objectives and difficulty; independently solve each item, check every distractor/accepted answer, units, assumptions, hints, feedback and transfer. Approve reference bank and UI. Extend shared grading only for demonstrated needs; preserve IDs and progress.
2. **Cross-subject references:** BST and linear transformations are proposed exemplars, not approved content. Verify aligned Learn → Experiment → Practice journeys, textbook-led scope, reusable components, bounded engines, navigation and comprehension. Keep other lessons unpublished.
3. **Low-cost authoring pilot:** evaluate the released procedural skills through real, scoped authoring tasks using the [evaluation cases](docs/learning/quality.md#procedural-skill-evaluation-pilot-planned), exact reference, schema, task card and targeted checks. Compare with the old skills where practical; refine only in response to observed shortcomings. Measure actual usage when available, correction/review rounds. Independently verify generated material. Obtain first-use learner feedback; distinguish qualitative feedback from demonstrated efficacy. Resume small approved batches after review.
4. **Multiplayer:** private two-player trivia vertical slice after bounded consolidation and authoring validation, not the entire catalog. See [games roadmap](docs/roadmap/games.md) for scoring, authoritative timing, reconnect, room isolation and budget. The proposed first game is private friend-vs-friend trivia with topic selection, ten questions, 60 seconds and a wrong-answer penalty. Provider and deployment decisions remain deferred.

Exit gate: reviewed reference for each surface, aligned objectives, proven reuse, deterministic bounded engines, fail-closed publication, progress compatibility, responsive/accessibility and cross-browser verification, documented low-cost authoring path. Learn/Experiment designs are released; don't reopen aesthetic decisions without concrete defects or learner evidence.

## Technical follow-ups

- Separate architecture milestone: implement approved [curriculum hierarchy](docs/learning/curriculum.md#approved-curriculum-direction-implementation-deferred) and evaluate evidenced [domain UI reuse](docs/engineering/decisions.md#domain-component-reuse--approved-direction-implementation-deferred). Address formula renderer capabilities when actual mathematical lessons require them; no speculative library or migration in the skill workstream.

- Audit long-run load-balancing resource growth and enforce bounds where needed. See [instructional primitives and profiling](docs/learning/instructional-primitives.md). Preserve distinct engine clocks/state ownership; profile before optimization.
- Defer catalog pagination/on-demand Practice metadata until [payload evidence](docs/learning/quality.md#publication-and-payload-checkpoint) justifies it. Preserve static hosting, IDs and progress.
- When touching shared surfaces, simplify layout ownership, canonical destination helpers and shared theme test fixtures; avoid speculative rewrites. Investigate previously measured unused JS only if material to current performance.
- When adjusting Playground layout, consolidate width ownership in the workspace. Keep the simulation-stage container breakpoint independent.
- Verify topic destination semantics before sharing URL helpers. Keep OS and legacy reading-theme coverage when consolidating test setup.
- Consider representative URL and Lighthouse checks as the catalog grows.
- Keep the 70-cell homepage pathfinding demo compact. Revisit only for an approved use case or measured defect.
- Validate legacy drafts one at a time per [curriculum](docs/learning/curriculum.md). Consider descriptive URLs only with explicit redirects and progress compatibility.

## Deferred ideas

- Prioritize DSA, mathematics, systems, ML and Applied AI; substantial security/cloud/embedded expansion is lower priority.
- Visualizers/challenges for data structures, sorting, graphs, math and probability. Manual interactions need accessible alternatives.
- Adaptive practice, spaced repetition, shareable configurations, bookmarks, study guides, privacy-friendly analytics, community contributions and optional AI tutoring.
- Accounts, cross-device progress, email/SMS practice and runtime services require separate architecture, privacy, security and cost review.
- Consider brand/domain checks, llms.txt and platform-branded social distribution after curriculum stabilizes. No SEO or usage claims without evidence.

Collect reproducible engineering evidence (architecture, tests, failure/reconnect behavior, load-test settings/results and real usage) for portfolio reporting. Never invent scale or impact.
