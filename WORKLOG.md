# Worklog

Future work only. These proposals and deferred ideas require separate approval before implementation.

## Product priority — consolidation, then multiplayer

User direction (2026-12-13): build stkwise as a substantive engineering portfolio project, not primarily a large article catalog. Finish a bounded consolidation pass, establish a low-risk authoring path, then prioritize a real online multiplayer feature. Do not delay the multiplayer design until all legacy drafts are rebuilt or every planned track is populated. Keep unapproved content out of production.

Consolidation exit criteria (updated user direction, 2026-12-14): a polished reference and repeatable authoring/verification workflow for each of Learn, Experiment and Practice; aligned learning objectives across them; shared components where behavior genuinely overlaps; bounded deterministic engine behavior; fail-closed publication; stable IDs and progress; verified responsive/accessibility behavior; and a measured low-cost authoring pilot with independent correctness review. Learn V3 is the approved design direction, not proof that the other surfaces or generation workflows are finished. Do not rush to multiplayer or mass content generation merely because Learn looks polished.

Next bounded stages, one at a time:
1. Finish current caching release review. Audit the existing Caching Experiment/Playground against its lesson, supported strategies/policies, actual engine and controls. Establish a rendered reference experiment with a meaningful default scenario, predictions, adjustable variables, observable outcomes, reproducible comparisons and clear explanations. Consolidate demonstrated shared controls, engine/adapters, playback, workload bounds and accessibility; preserve intentional differences in simulation clocks/state. Check max/invalid inputs, deterministic traces, reset/cancel, mobile/light/dark and keyboard behavior. Use BST and a mathematical example later to test reuse rather than generalizing from caching alone.
2. Audit the caching question bank and Practice interface. Map items to objectives and difficulty; solve independently; check all answer choices, assumptions, units, notation, distractors, hints, feedback and transfer beyond worked examples. Establish an approved bank and rendered assessment reference. Evaluate supported answer types (including numeric/ordered answers where appropriate); extend shared grading/session/persistence only for demonstrated needs. Preserve stable question semantics and saved progress.
3. Test the whole Learn → Experiment → Practice journey on a small set of reference modules, using textbook-led scope and the approved-only catalog. Check navigation, formula/reference anchors, state and progress consistency, and learner comprehension. Keep the other legacy drafts unpublished.
4. Update existing visualizer, engine, practice and lesson skills from verified examples, not speculative instructions. Each compact authoring task card specifies objective, nearest exemplar, allowed files/components, expected trace or independently solved answers, risk/mitigation and targeted checks. Use provider-neutral lower-cost models for routine drafts, independent verification and escalation for unresolved technical risk. Measure actual usage, corrections and review rounds when available. Do not authorize routine authors to edit shared infrastructure or publish.
5. Run a small low-cost authoring pilot and review quality before opening larger batches. Then move to the separately reviewed multiplayer vertical slice; do not require rebuilding every legacy lesson or every planned track, or pursuing speculative optimizations.

The experiment and question-generation audits are next planning work, not automatic authorization for a broad redesign. Keep findings in owning skills and quality documentation; WORKLOG records ordering and exit criteria, not duplicate technical instructions. No paid service or backend provider is approved by this direction.

Collect reproducible engineering evidence for eventual resume/LinkedIn use: architecture decisions, deterministic test fixtures, two independent browser sessions, failure/reconnect behavior, load-test configuration and results (latency percentiles, concurrency, error rates), deployment and real usage when available. Do not claim scale, users, performance, or learning impact that has not been measured. The student AI subscription is an authoring tool, not a runtime dependency; keep the platform provider-neutral.

## Workflow and release quality

- Follow [content quality and authoring workflow](docs/content-quality.md): existing-material audit, verified examples, independent learner feedback, and low-context pilot before new content expansion.
- Pilot the task router in AGENTS.md; measure actual usage, files read, review iterations and correctness. Improve scoped instructions only when real work exposes a gap.
- Extend existing preservation, accessibility, and browser coverage as content grows. Consider content snapshots, URL-mapping checks, and lightweight Lighthouse thresholds. Investigate measured unused JavaScript (about 28–29 KiB) and variable Learn/Practice load performance before changing client code.
- Extract reusable load-balancing behavior when a second simulation or embedded lesson demonstrates a need.
- Revisit article measure and simulator container nesting only where they impair usability. Preserve meaningful topology controls.
- Evaluate descriptive public article URLs with legacy redirects, consistent canonicals, and progress compatibility. Consider a matching local runner for Linux visual baselines if rendering differences remain costly.
- Complete trademark, domain, and social-handle checks before adopting Stackwise as the final brand.

## Bounded architecture audit

- Review [the proposed instructional components and simulation profiling plan](docs/instructional-primitives-review.md) after publication. Adopt shared primitives only after separate approval and when lessons demonstrate a need.
- Revisit paged Learn discovery and on-demand Practice progress metadata when real catalogue sizes approach the [publication benchmark](docs/content-quality.md#publication-and-payload-checkpoint). Use measured browser costs before changing either surface.
- **P2 · Playground sizing.** `components/visualizer-workspace.tsx` and `app/globals.css` combine generic navigator grids and visualizer-specific width rules. Consolidate width ownership in the workspace when changing its layout. Keep the simulation-stage container breakpoint independent.
- **P3 · Shared paths and test fixtures.** Unify topic destination construction across `lesson-navigator`, `module-context-nav`, and `learn-library` while preserving selected versus primary topic semantics. Reuse `lib/theme.ts`'s theme key in browser setup so a future key change cannot silently test default dark mode. Keep explicitly testing OS and legacy preference behavior.
- Preserve existing reuse boundaries. Fixed lesson frames, commit-on-completion tree operations, continuous load balancing, and request-driven caching have different clocks and state ownership. The homepage gold and theme-dependent primary token also serve different contrast roles.

## Deferred product ideas

### Learning experience and content

- Topic-based learning and improved search. Add structured tracks and paths with prerequisites, ordering, bookmarks, local progress, and reuse of lessons, visualizers, and question banks across tracks.
- Adaptive practice based on incorrect answers and knowledge gaps, plus spaced repetition and personalized review schedules.
- Shareable simulation configurations, downloadable study guides, privacy-friendly analytics, and community contributions.
- After the content quality gates, use the existing curriculum roadmap in the project records: prioritize DSA and mathematics (linear algebra, probability, statistics, game theory), separate Machine Learning from Applied AI, and defer substantial security/cloud/embedded expansion. Do not reconstruct the lesson catalog here.

### InferML reference — future learning expansion (2026-12-14)

Reference: [InferML course](https://inferml.in/course). Use the public curriculum and learning experience as comparative research, not as a specification to clone. The authenticated coding environment, paid features and underlying implementation were not verified. This entry records proposed follow-up work; it does not change the consolidation → authoring pilot → multiplayer priority or authorize implementation.

- **High priority during the existing authoring workflow:** cross-check the existing curriculum against the reference for omissions and prerequisite ordering, particularly linear algebra (projections, eigenvectors, SVD/PCA), probability/statistics (sampling, inference, bootstrap), ML (regression, classification, clustering, ensembles, evaluation), optimization and deep learning. Keep mathematics in its own tracks, Machine Learning separate from Applied AI, and reuse canonical prerequisite links rather than duplicating material. Do not create a new curriculum inventory here.
- **High priority during approved lesson design:** connect theory, relevant experiments and independent practice at the concept level using the existing registry and mode navigation. Prefer prediction, parameter changes, edge cases and failure exploration over passive animations. Preserve standalone Learn, Playground and Practice libraries; do not introduce a new navigation model or blanket redesign.
- **Later content enhancements:** explicit prerequisites and related lessons; progressive practice difficulty with meaningful feedback; estimated duration only where justified; reusable visualization primitives only after demonstrated need. Candidate experiments: gradient descent (step size and convergence), KNN (distance/K and decision boundaries), central limit theorem (sampling distributions), decision trees (splits and overfitting), transformer attention (scores and masks).
- **Deferred engineering proposal — browser coding exercises:** investigate lazy-loaded Python execution using Pyodide/WebAssembly in a dedicated Web Worker, with a small editor, original independently verified tests, cancellation/timeouts, worker reset, bounded output and resource limits. A worker alone is not a security sandbox; evaluate network/storage access, CSP and isolation before any public release. Client-side tests are inspectable and unsuitable for authoritative competitive grading. Measure first-load and warm-run costs on desktop/mobile; keep the runtime out of article/library payloads. Start with one approved exercise (e.g., K-means or matrix multiplication) if separately authorized. Pyodide is a stkwise proposal, not a verified InferML implementation detail. No backend, dependency or paid service is approved.
- **Deferred application practice:** multi-stage case studies with independently authored tasks and expected results, such as URL shortener (hashing/caching/storage), order book (data structures/concurrency), recommendation engine (linear algebra/ML), document search (retrieval/embeddings) or distributed failure (replication/retries). Consider cumulative assessments only after a coherent approved lesson sequence exists. Defer videos, certificates and monetization.

Follow [content quality and authoring workflow](docs/content-quality.md) for source provenance, independent verification and exact-revision publication approval. Do not copy InferML prose, illustrations, code, exercise solutions, tests or proprietary assets; author original equivalents and review licenses for any reused material.

### Visualizers and challenges

- Preserve the compact 70-cell homepage pathfinding demo. Revisit its scope only for an approved teaching use case or a measured defect.
- Add visualizers for arrays, linked lists, stacks, queues, heaps, trees, graphs, hash maps, tries, sorting, union-find, recursion, backtracking, and dynamic programming. Support custom inputs, deterministic step-by-step execution, code and pseudocode, and complexity explanations.
- Explore Visualize, Experiment, and Challenge modes. Add manual sorting, heap construction, tree operations, linked-list manipulation, graph traversal, and engineering challenges. Validate actions, offer educational feedback, and consider operation or efficiency counts. Provide keyboard and click equivalents for drag-and-drop.

### Educational games and multiplayer

- Online multiplayer is the next major engineering product milestone after the bounded consolidation and publication/authoring gates; not the current implementation task. First-priority game: friend-vs-friend trivia with topic selection, 10 questions per player, 60 seconds and negative scoring for wrong answers. See [games roadmap](docs/games-roadmap.md) for pilot candidates, architecture boundaries, reference-project findings and staged infrastructure options. No new libraries, navigation section, account system or paid service until explicitly approved.

### AI assistance, accounts, and infrastructure

- Explore contextual AI practice assistance and tutoring, Socratic hints, alternative explanations, mistake analysis, personalized follow-ups, knowledge-gap recommendations, and free-response grading. Ground answers in verified content. Evaluate outputs and provide prompt-injection defenses, rate limits, cost controls, and privacy safeguards.
- Consider accounts, authentication and authorization, secure sessions, account security, database-backed progress, cross-device synchronization, histories, and preferences. Evaluate architecture, costs, and security before adding runtime services or leaving free static hosting.
- Consider opt-in daily practice by email or SMS, with phone verification where needed, consent, unsubscribe, privacy, abuse prevention, and scheduling.

### Distribution

- Consider generating llms.txt / llms-full.txt from the validated public content manifest, inspired by AI Atlas. Defer until the curriculum stabilizes; avoid duplicating the catalog or promising AI indexing benefits.

- Explore Remotion video generation, automated social repurposing, and shared article/video visualizations. Use platform-branded accounts without the personal name and keep ongoing social maintenance to about 20 minutes per day.
