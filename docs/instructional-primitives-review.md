# Instructional primitives and simulation performance — planning review

Reviewed source at 5d71a2ece8feebc9ee22e56619a7635589e8d7ec. The shared assessment is on main. This document records proposals, not implementation or a new release gate for the active publication/data milestone. Integrate these findings into the appropriate owning docs after the active Codex milestone; avoid parallel edits to its files.

## Performance findings (source inspection, not profiling)

- Caching: lib/caching/cache.ts uses array find/filter/spread/slice per access (O(capacity)); the UI limits capacity to 5. Keep the transparent implementation unless measured requirements change.
- BST/AVL: UI caps trees at 31 nodes. BST records cloned snapshots; AVL keeps cached heights and structurally shares unchanged subtrees. Rendering memoizes tree layout. Preserve deterministic playback and pedagogical frames; do not optimize away observable steps.
- Homepage pathfinding: 7x10 grid. lib/pathfinding/grid.ts uses array shift for BFS, wall array includes, and sort/shift for A*. components/pathfinding-hero-demo.tsx schedules a timer per visited/path cell and rerenders the small grid. Adequate bounded workload by inspection, not proven by benchmark. User decision (2026-12-13): keep the existing 70-cell scale; no giant BFS/pathfinding visualizer or algorithm/data-structure optimization project is needed. Supersede prior backlog proposals for a full-sized visualizer. Revisit only if an approved teaching use case or measured defect justifies it. Preserve the existing compact demo and keyboard/reduced-motion behavior.
- Load balancing: lib/load-balancing/simulation.ts stepSimulation clones all completed and dropped requests and calculateMetrics reduces completed history each tick. The UI supports up to 40 arrivals/s, four servers, five active slots and twelve queue slots per server, with continuous 100ms simulated steps. At a fixed arrival rate the history grows linearly, per-tick historical work grows linearly, and cumulative historical work over a long run can grow quadratically. Highest-priority simulation performance investigation. Inspect history consumers and public engine API before changes; prefer incremental counts/latency aggregates and a bounded recent-event buffer only where exact history is unnecessary; preserve deterministic metrics, reset/retry/drop semantics and any explicit full-history test or replay contract. Do not silently truncate a relied-upon event log.
- LessonAnimation starts paused, advances via one timeout, cleans up on effect changes/unmount. Homepage tree showcase already uses IntersectionObserver, document visibility and reduced-motion controls. Extend appropriate visibility/cleanup behavior to long-running or offscreen animations when justified. Pausing a hidden tab must not alter simulated time semantics silently.
- No evidence yet that workers, Canvas, WebGL, a new framework or server-side computation are necessary.

After current publication/data payload measurements, run targeted production-export browser profiling (representative mobile/CPU throttling and desktop, cold navigation, idle, active and long-running simulation). Capture scripting/rendering time, long tasks, frame responsiveness, memory trend, tick duration, event count, active timers and reset/unmount cleanup. Compare short/long runs and maximum supported settings; use deterministic engine benchmarks separately from browser rendering. Compare before/after with same configuration. Profile load balancing long runs first; optimize measured problems and test against independent traces. No invented timings, no blanket performance claims from source or Lighthouse scores.

## Load-balancing benchmark — 2026-12-13

Preliminary engine-only benchmark of simulation.ts at 5d71a2e, manually transcribed to JavaScript with types removed (not a byte-verified compiled repository build). Node 22.16.0, Linux x86_64 AMD EPYC 9V74 container. Round robin, no failure windows; 500 warmup steps per configuration then fresh state, 6,000 x 100 ms simulated steps without wall-clock waits. Single run per case; median/p95 calculated over the preceding 100 ticks at each checkpoint, explicit GC after checkpoint for retained heap delta relative to fresh state. Timings exclude React rendering, UI scheduling and explicit checkpoint GC; natural GC may affect tick times. No actual mobile/browser profiling.

| Config (rate / servers / service ms / active / queue per server) | Generated at 600s | Median tick ms at 10s / 60s / 300s / 600s | Final-window p95 ms | Heap delta MiB |
| --- | ---: | --- | ---: | ---: |
| Default 12 / 3 / 250 / 2 / 5 | 7200 | 0.0059 / 0.0193 / 0.0780 / 0.1208 | 0.2206 | 0.676 |
| High throughput 40 / 4 / 100 / 5 / 12 | 24000 | 0.0138 / 0.0618 / 0.2382 / 0.6325 | 2.9803 | 1.128 |
| Overloaded 40 / 1 / 1000 / 1 / 12 | 24000 | 0.0080 / 0.0475 / 0.2572 / 0.6334 | 3.1583 | 1.965 |

Request conservation, completed/dropped counters and average latency recomputation passed at all 12 checkpoints. Overloaded final counts: 599 completed, 23,388 dropped, 12 queued, 1 active. Results support history-dependent work, not a demonstrated unacceptable interactive slowdown. Defer engine changes unless production-browser profiling on representative devices or a future requirement demonstrates material impact. Retain incremental aggregates/bounded history as a targeted optimization proposal; no broad engine refactor, pathfinding expansion or multiplayer delay. No application changes. If the current Codex candidate already integrated an earlier version of this document, carry this short benchmark section into the existing owning note without duplicating the full document.

## Educational implementation checkpoint

See content-quality.md and caching-reference-pilot.md for research and approval. Current implementation has shared multiple-choice Assessment and grading/progress/retry, fixed-step LessonAnimation (AVL exemplar), deterministic Playground engines, contextual lesson references and topic navigation. It does not yet deliver the approved caching teaching sequence in production, reusable inline prediction/hint/reveal, numerical/ordered transfer answers, consistent objectives/prerequisite checkpoints, fully revised lessons, spaced review or learner-outcome evidence. The approved standalone caching prototype demonstrates several of these patterns, not an integrated implementation. User review of one prototype and technical tests do not establish learning efficacy.

Research anchor: Dunlosky et al. (2013), https://doi.org/10.1177/1529100612453266 — practice testing and distributed practice high utility; self-explanation and elaborative interrogation moderate utility, evidence more limited. Design prompts to elicit thought/retrieval, not merely highlight text. Existing research/teaching notes remain authoritative; use direct sources as needed.

## Approved instructional sequence

User endorsed this flexible learning sequence on 2026-12-13. Make it the default authoring guideline, not a fixed page template or required number of sections:

1. Motivation: establish why the concept matters.
2. Intuition: build a mental model using a concise example or useful visual.
3. Explanation: introduce the governing rule, assumptions, or invariant.
4. Consider: ask the learner to predict or explain before revealing the outcome.
5. Worked example: show the reasoning and intermediate steps.
6. Experiment: let the learner vary inputs or explore consequences when useful.
7. Independent exercise: apply the concept to an unfamiliar input with less guidance.
8. Retrieval: reinforce the concept, provide corrective feedback, and revisit later when practical.

Design the independent transfer task and solve it before drafting (backward design). Check prerequisites where necessary. Use optional hints, accessible static equivalents, misconception-specific feedback and spaced review where appropriate; omit interactions that do not improve instruction. A small mathematical example may combine several stages; a definition does not need a simulator. Do not create a separate renderer for each stage. The endorsed sequence is not approval of every proposed component design or unreviewed lesson. Carry this into docs/content-quality.md and the existing lesson skill when integrating the branch; link rather than duplicate detailed rationale.

## Proposed minimal reusable authoring vocabulary

The user proposes yellow textbook-style "Consider..." callouts spread naturally through lessons. Recommend one shared Callout/Consider primitive, rendered via the existing MDX component mapping with centrally defined styles, not handwritten per-lesson CSS. Start with static, server-rendered semantic callout and native optional answer/hint disclosure; no client JS for simple text/reveal. Illustrative syntax only (validate actual schema/allowlist): <Consider>Why does a cache hit not guarantee fresh data?<Reveal>Data can change at the source after the cached copy was created.</Reveal></Consider>. A plain prompt can omit Reveal. Use subdued yellow tint/left rule, explicit label, optional icon, accessible light/dark contrast and keyboard behavior. Preserve readable flow; no mandatory box quota, no color-only meanings, no unnecessary alert roles.

Additional semantic variants only with concrete need: key rule/definition, misconception, worked example, optionally hint. One common styling/semantic primitive rather than one component/style system per lesson. Reuse Assessment for graded interactions, and extend its answer model only for approved concrete needs (numeric and ordered inputs for caching); do not conflate a reflection or hint with saved grading/mastery. Reuse LessonAnimation for purposeful steps; prediction before reveal and conditional progression should compose with existing engine and shared components when a real case warrants it. Use a static worked solution for non-JS reading, optional progressive hints, and clear model assumptions.

Example Consider: Capacity 2, requests A,B,A, then C. Which key is evicted, and why? B is LRU because the hit on A made A most recent. Place before revealing the fourth step; allow thinking first. For an important rule, use ordinary prose or a brief semantic callout when it genuinely improves comprehension. The exact visual design is proposed, not approved.

Cheap coding models should author declarative lesson content and approved component invocations, not custom JS/CSS, shared behavior or new UI primitives. Review executable MDX as code, constrain recognized components and props, preserve canonical anchors and approval policy, validate render and references. Document accepted syntax with one working exemplar in the existing lesson skill after implementation. Avoid creating a general DSL or large component library before the reference pilot establishes actual needs.

## Authoring contract — proposed for the caching pilot

Keep the author-facing vocabulary small. These names and examples are a proposed contract, not existing MDX exports; confirm against the integrated caching candidate before implementing. Use ordinary Markdown for most prose, headings, lists, tables and code.

| Author-facing building block | Ownership / status | Use |
| --- | --- | --- |
| Markdown prose | Existing MdxContent | Motivation, intuition, explanation, assumptions, definitions, worked reasoning |
| Consider | Add shared server-rendered callout | Prediction or self-explanation before the answer |
| KeyIdea | Same callout primitive; add only if used | Concise governing rule |
| Misconception | Same callout primitive; add only if used | Correct a specific likely misunderstanding |
| WorkedExample | Plain Markdown first; shared callout variant if needed | Inputs, reasoning, intermediate steps, result |
| Reveal | Add native details/summary wrapper | Optional hint or explanation, hidden until requested |
| Lesson animation / experiment | Existing LessonAnimation and engine-backed Playground; approved named adapters | Purposeful steps, captions, reset, parameter changes |
| Your turn / graded assessment | Existing shared Assessment, session and grading | Independent application; extend numeric and ordered answers for caching only |

### Minimal MDX example

```mdx
## Eviction

LRU removes the item that has gone the longest without an access.

<Consider>

An empty cache has capacity two. After requests A, B, A, which key
will be evicted when C is requested? Explain why.

<Reveal label="Hint">

Think about the most recent access, not the original insertion.

</Reveal>

<Reveal label="Explanation">

B is evicted. The final order is C, A (most recent first).

</Reveal>

</Consider>

<KeyIdea>

LRU tracks recency of access, not insertion order.

</KeyIdea>

## Your turn

Starting empty with capacity two, trace X, Y, Z, Y, X.
Find the final order (most recent first), hit rate, number of
evictions and average latency using a 5 ms hit and 80 ms miss.

```

The Your turn exercise is illustrative prose; its graded inputs should come from the approved question/exercise data and existing Assessment integration, not a new per-lesson React form. Independently checked expected results: X,Y; 20%; two evictions; 65 ms. Keep worked and independent examples distinct.

### Implementation boundaries

- One internal Callout component with a small fixed semantic variant set and common styles; author-friendly names are thin aliases, not independent implementations. Consider is first; implement other aliases only for demonstrated instructional needs. A native Reveal accepts children and an optional short label, defaults to closed, and never records a graded attempt. Use normal semantic headings for larger worked examples.
- Register allowed names centrally through MdxContent. Simple callouts and disclosure are server-rendered with no new client JavaScript. No raw style/class props, arbitrary executable expressions, custom event handlers or author-supplied rendering callbacks. The existing trusted-MDX boundary remains; validation must actually enforce accepted syntax, not assume a component map is a sandbox.
- Interactive examples receive an approved named adapter with serializable validated inputs; no generic animation DSL or direct arbitrary engine execution from lesson text. Preserve independent simulator logic, deterministic frames, reduced motion, keyboard controls, and readable static equivalents. Reuse existing Assessment rather than create a second grading/session/persistence path.
- Shared visual tokens: subdued yellow Consider, explicit textual label, readable contrast in both themes, normal prose typography and spacing, responsive wrapping. No mandatory icons, quantity quotas or color-only meaning. The exact appearance needs rendered review.
- Cheap-model task card: lesson ID, objective/prerequisites, approved sources, independently solved transfer example, closest reference lesson, permitted syntax, allowed files and targeted checks. Content-only changes may touch the assigned draft, corresponding question data and original assets; shared component changes, dependencies, publication approvals and unrelated files are out of scope. If a required capability is absent, report it rather than inventing a workaround.
- Acceptance: build one faithful caching lesson using these boundaries; verify valid/invalid syntax, static export, both themes, keyboard disclosure, mobile wrapping, no added hydration for static callouts, question grading/progress compatibility and draft exclusion. Use targeted local tests and routine comprehensive CI. Add the short verified syntax/example to the existing lesson skill after implementation; do not copy this entire design note into the skill.

## Checkpoint — publication milestone interrupted

Remote main remains 5d71a2ece8feebc9ee22e56619a7635589e8d7ec; CI 49166806607 and Pages 49166806608 including verify-public-site passed. Codex reported locally implementing approved-only Caching export, neutral noindex retired simulator routes, three-browser caching exercises, and removal of excess catalog prefetch; the repeated synthetic scale measurement was interrupted by usage limits. No matching development branch was visible on remote at this check. Treat these as developer-reported local results, not independent verification. Resume the existing worktree, preserve uncommitted work, finish identical baseline/candidate measurements, integrate outstanding docs and push an exact review candidate; do not rebuild or deploy from an incomplete report.

## Reference lessons and workload safety (2026-12-13)

User wants a small set of well-polished examples before routine Gemini-assisted coding. Proposed reference set: caching (systems and measured tradeoffs), BST foundations (algorithm/invariant and guided search), linear transformations (mathematical intuition, visual reasoning and numerical transfer). Caching prototype is approved; BST and linear transformations are draft candidates, not approved for publication. Finish and review each against the instructional contract, verify examples independently, reuse existing components, then link only the accepted references from the lesson skill. Read the nearest relevant exemplar per task. This is a small reference set, not a new mass-content milestone; no additional lesson implementation during the active publication candidate.

Proposed local workload policy: use named limits and validate finite, bounded inputs at the public execution/adapter boundary, not only sliders. Keep current 70-cell pathfinding, 31-node trees and 5-entry cache UI limits. For continuous load balancing, propose a maximum 600,000 ms simulated time per interactive run (at most 6,000 normal 100 ms ticks and 24,000 arrivals at the existing 40/s upper bound). Stop playback cleanly, retain metrics and explain the limit; allow reset. Guard elapsed-time and arrival budgets for user-controlled operations, not just the Play button. Consider a total event/frame limit for future simulations, including invalid input, repeated actions, reset/cancel and unmount. Do not silently truncate history or change grading, replay, timing or offline test semantics. Exact limits are proposals to verify against the real engine and learning goals before implementation. Caps bound supported workload; they do not make a browser tamper-proof and are not multiplayer security controls.

Risk check for generated changes: record likelihood (low/medium/high), impact (low/medium/high), confidence (low/medium/high), concrete failure mode, affected scope, guard/limit and targeted test evidence. Report uncertainty; do not invent numerical breaking probabilities or claim safety merely from a model's estimate. An ordinary content-only change using verified components is usually lower blast radius than new engine/renderer logic or shared infrastructure; risk depends on actual diff and validation. Escalate medium/high risk that cannot be bounded or verified, particularly shared grading, persistence, security and concurrency. Never relax approval or release gates based on a low risk label. Canonical short instructions live in the lesson and engine skills.

## Bounded next priorities

1. Finish active publication/data architecture milestone and verify release.
2. Implement approved caching pilot using shared assessment/animation and a minimal reusable Consider/reveal pattern if user approves. Numerical/ordered independent assessment only as needed for the approved design. Check educational correctness, accessibility and authorability.
3. Profile load balancing and other supported active/idle paths; address confirmed high-impact issues without broad engine rewrite. Keep remaining optimizations as measured backlog.
4. Verify one low-cost coding-model lesson authoring task, and qualitative first-use/novel transfer feedback when available. No requirement to rewrite all legacy lessons or implement spaced review before multiplayer.
5. Move to separately reviewed multiplayer design as planned in the consolidation roadmap. Defer broad content growth and speculative teaching components.

The learning sequence and compact pathfinding scope are user decisions. No new implementation, exact callout visual approval, measured performance result, or multiplayer authorization is implied by this record.
