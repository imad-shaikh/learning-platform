# Worklog

Future work only. These proposals and deferred ideas require separate approval before implementation.

## Product priority — consolidation, then multiplayer

User direction (2026-12-13): build stkwise as a substantive engineering portfolio project, not primarily a large article catalog. Finish a bounded consolidation pass, establish a low-risk authoring path, then prioritize a real online multiplayer feature. Do not delay the multiplayer design until all legacy drafts are rebuilt or every planned track is populated. Keep unapproved content out of production.

Consolidation exit criteria: one shared assessment presentation/controller; consistent shared layout/navigation/control primitives where behavior truly overlaps; a fail-closed publication registry; the approved caching reference implemented and verified; a repeatable content-only task card with schema/example/targeted checks; resolved public browser regressions and verified release; prioritized audit findings with nonblocking cleanup deferred. No target of zero duplicated lines or arbitrary code-size metrics. Preserve intentional surface differences and avoid speculative frameworks. The shared assessment and maintainability audit are complete. Publication and content payloads are the remaining consolidation checkpoint.

After this gate: run a small low-cost, provider-neutral authoring pilot on an approved draft; independently verify its accuracy and get user approval before publication. Content drafting may then proceed in parallel with multiplayer engineering. Prioritize private two-player trivia as the first online vertical slice, with a separately reviewed architecture, threat model and operating budget. See [games roadmap](docs/games-roadmap.md). No backend provider, paid service, or deployment is approved by this direction alone.

Collect reproducible engineering evidence for eventual resume/LinkedIn use: architecture decisions, deterministic test fixtures, two independent browser sessions, failure/reconnect behavior, load-test configuration and results (latency percentiles, concurrency, error rates), deployment and real usage when available. Do not claim scale, users, performance, or learning impact that has not been measured. The student AI subscription is an authoring tool, not a runtime dependency; keep the platform provider-neutral.

## Workflow and release quality

- Implement the approved caching reference pilot and fail-closed publication policy in one bounded candidate. Only explicitly approved lessons belong on the public website. Keep 24 legacy lessons and related assets/tests in source, not the public curriculum. See [publication policy](docs/content-quality.md#public-publication-policy--approved-lessons-only) and [pilot](docs/caching-reference-pilot.md).
- Follow [content quality and authoring workflow](docs/content-quality.md): existing-material audit, verified examples, independent learner feedback, and low-context pilot before new content expansion.
- Pilot the task router in AGENTS.md; measure actual usage, files read, review iterations and correctness. Improve scoped instructions only when real work exposes a gap.
- Extend existing preservation, accessibility, and browser coverage as content grows. Consider content snapshots, URL-mapping checks, and lightweight Lighthouse thresholds. Investigate measured unused JavaScript (about 28–29 KiB) and variable Learn/Practice load performance before changing client code.
- Extract reusable load-balancing behavior when a second simulation or embedded lesson demonstrates a need.
- Revisit article measure and simulator container nesting only where they impair usability. Preserve meaningful topology controls.
- Evaluate descriptive public article URLs with legacy redirects, consistent canonicals, and progress compatibility. Consider a matching local runner for Linux visual baselines if rendering differences remain costly.
- Complete trademark, domain, and social-handle checks before adopting Stackwise as the final brand.

## Bounded architecture audit

- **P1 · Publication pilot prerequisite.** Route parameters and metadata, sitemap, Learn search, and curriculum currently read the full catalog through `app/learn/[id]/page.tsx`, `app/sitemap.ts`, and `lib/content.ts`. Derive the public surfaces from one fail-closed approved catalog and retain the independent authoring manifest.
- **P2 · Playground sizing.** `components/visualizer-workspace.tsx` and `app/globals.css` combine generic navigator grids and visualizer-specific width rules. Consolidate width ownership in the workspace when changing its layout. Keep the simulation-stage container breakpoint independent.
- **P3 · Shared paths and test fixtures.** Unify topic destination construction across `lesson-navigator`, `module-context-nav`, and `learn-library` while preserving selected versus primary topic semantics. Reuse `lib/theme.ts`'s theme key in browser setup so a future key change cannot silently test default dark mode. Keep explicitly testing OS and legacy preference behavior.
- Preserve existing reuse boundaries. Fixed lesson frames, commit-on-completion tree operations, continuous load balancing, and request-driven caching have different clocks and state ownership. The homepage gold and theme-dependent primary token also serve different contrast roles.

## Deferred product ideas

### Learning experience and content

- Topic-based learning and improved search. Add structured tracks and paths with prerequisites, ordering, bookmarks, local progress, and reuse of lessons, visualizers, and question banks across tracks.
- Adaptive practice based on incorrect answers and knowledge gaps, plus spaced repetition and personalized review schedules.
- Shareable simulation configurations, downloadable study guides, privacy-friendly analytics, and community contributions.
- After the content quality gates, use the existing curriculum roadmap in the project records: prioritize DSA and mathematics (linear algebra, probability, statistics, game theory), separate Machine Learning from Applied AI, and defer substantial security/cloud/embedded expansion. Do not reconstruct the lesson catalog here.

### Visualizers and challenges

- Build the full pathfinding visualizer using the existing engine. Consider BFS, DFS, Dijkstra’s, A*, greedy best-first, bidirectional BFS, weighted terrain, grid sizing, draggable endpoints, playback speed, pause/resume/step, side-by-side comparisons, code highlighting, complexity explanations, and challenges.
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
