# Content quality and authoring workflow

**Decision (2026-12-12):** Pause new educational content expansion after V3. The curriculum is a backlog, not a publishing quota. First audit the existing material, validate its examples and simulations, obtain independent learner feedback, and pilot a low-context authoring workflow. No content or infrastructure change is implied by this record.

## Gates before expansion

1. Finish and visually approve the V3 workspaces. Preserve the shared header, static hosting, existing content IDs and progress. Use a stable review candidate for testing; no unfinished redesign on main.
2. Inventory all existing lessons, question banks, figures, snippets and examples from the registry and manifest. Record per-item status (unchecked, pass, needs correction, blocked), source/expected result and evidence. Begin with the four linked lessons (caching, load balancing, BST, AVL); then cover all other lessons. Check each factual claim, prerequisite, code/trace result, diagram label, source/license and reference anchor. Prioritize incorrect or misleading content, broken examples and missing teaching steps. Missing evidence is not a pass.
3. Validate the existing three Playground modules and homepage demonstrations: deterministic replay, independent expected results, engine invariants, limits, failure states and UI agreement. See the matrix below. Check all question keys, distractors, explanations, reference alignment and saved progress. Use existing tests plus narrowly scoped missing cases; passing CI alone is not educational validation.
4. Establish a reference lesson format by revising existing material in place. Caching is a useful pilot for older short lessons; AVL is an existing richer reference, not a certification of accuracy. Preserve IDs, dates and routes. Review discovery and prerequisite ordering without changing taxonomy prematurely.
5. Conduct an independent first-use session on the exact candidate. Ask the learner to discover a topic, read an explanation, predict and run an experiment, answer questions, request help and return to the lesson, and resume after reload. Let them explore without coaching; record where they hesitate, what they misunderstand, what they expected and whether they can explain the concept afterwards. Include a mobile pass if feasible. Avoid recording personal information; obtain consent for any recording. One friend is a qualitative pilot, not broad usability validation. Provide a reachable preview or supervised local session; localhost on the developer's device is not a public URL. Keep current production stable; user approves any public preview deployment. Classify findings as blocking, important or minor, fix blocking issues, retest affected journeys.
6. Pilot the updated skills on one revised existing lesson and, only when the audit and learner review permit, one approved new lesson. Measure context loaded, model/effort, number of review passes, actual usage if available, and quality findings. Revise skills based on evidence; do not claim token savings before measuring. Require independent correctness review for the pilot.
7. Resume small approved batches only after the user reviews the audit, pilot and feedback. Prefer prerequisite order and link existing material instead of duplicating it. No mass generation, no unreviewed publishing.

## Lesson contract

Teach an observable skill, not a news item or personal blog narrative. Start with the problem and prerequisites; define the rule/invariant or model; use a worked example with inputs, steps and expected output; explain why it works, limits, complexity/tradeoffs and likely misconceptions where relevant. End with a short retrieval/application check or existing practice link when available. Use original functional diagrams when they help. Not every lesson needs code, a simulator or the same headings. Math uses notation and worked reasoning; systems state assumptions and tradeoffs. Avoid filler, arbitrary word counts and dates in visible presentation. Keep source publication metadata, stable IDs, canonical URLs and existing assets/progress. Verify code or traces, citations and licenses. Do not invent or duplicate questions or examples simply to fill a template.

## Existing example and simulation audit matrix

See the [linked learning experiences audit](content-audit.md) for the first-pass evidence.

| Experience | Minimum evidence |
| --- | --- |
| Caching | Cold miss, repeated hit, LRU recency and eviction at capacity, capacity changes/reset, latency and metric calculations; distinguish TTL/invalidation in the lesson from what the simulator actually implements. |
| Load balancing | Routing strategy and tie-break, fixed-clock deterministic replay, queue/capacity saturation, failure/recovery, throughput/latency and reset; compare UI counts and trace to engine. |
| BST | Empty, duplicate, missing key, deletion leaf/one-child/two-child/root, skew, traversals, predecessor/successor/min/max, size limit and challenge feedback. Check ordering after every completed operation. |
| AVL | LL/RR/LR/RL insertions, balanced-child deletion, cascading rebalances, cached heights and node identities, transient vs finished states, mode change, playback/cancellation; compare all completed trees against sorted unique keys and balance invariants. |
| Homepage demos | Pathfinding reachable/unreachable paths, endpoints, reset/new maze, deterministic fixture and reduced motion; tree demonstration, sample question feedback and navigation. |
| Questions and cross-surface | Independently derive every answer, check anchors and explanation, matching vs mismatching draft transfer, shared grading/progress, review and resume, storage errors and browser navigation. |
| All rendered surfaces | Real operation states, mobile and desktop, light/dark, keyboard and reduced motion, Chromium/Firefox/WebKit, no regressions to static base path. |

For each case, record actual input, expected output/invariant, observed result, test or screenshot reference and fix/retest if needed. Use existing tests before adding duplicative ones. Automated engine correctness and learner comprehension are separate gates.

## Low-context authoring

- Use the relevant existing skill only. Read NOW.md, the specific task, closest verified exemplar, schema and relevant tests. Do not reload all curriculum, unrelated skills, or full repository unless blocked. Batch local discovery in one command; use deterministic scripts/tests for mechanical checks.
- Routine scoped drafting, diagram text and formatting: choose a lower-cost available model at Low effort; use Medium if needed for worked reasoning. Stronger model/High for nontrivial algorithms, new engine design, disputed technical claims, independent correctness audit and final release decisions. Model labels vary; use actual available options. No quality or test concessions. Escalate uncertainty instead of guessing. Avoid delegation overhead for one small task.
- Pass a compact task card: operation (audit/revise/add), topic, audience/prerequisites, objectives, canonical IDs/paths, example input/expected output, verified references, scope and targeted checks. Do not make authors rediscover settled decisions. Report only changed paths, verified claims/examples, tests and blockers.
- Author one lesson or bank at a time during the pilot. Reuse the manifest/registry, existing MDX renderer and shared quiz/progress. Use targeted checks on each edit, full release checks at integration. No new framework, paid service or new content pipeline without demonstrated need.
- A low-effort author is not the sole verifier. A separate reviewer checks technical correctness, instructional quality, example results, answer keys and attribution. Escalate unresolved or high-risk topics. Only publish approved and verified material.
