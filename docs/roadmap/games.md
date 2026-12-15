# Educational games and multiplayer roadmap

Recorded 2026-12-12. Updated 2026-12-13: user prioritizes substantial online multiplayer after a bounded consolidation milestone, with lower-cost lesson authoring proceeding separately. Do not wait for all 24 unapproved legacy lessons or all planned tracks to be rebuilt. Finish shared assessment/layout boundaries, approved-only publication, approved caching reference, repeatable authoring pilot and release verification first; validate the specific trivia bank before it is playable. Independent learner feedback remains useful when available. The direction is approved, not a specific implementation/provider or paid service. [Content quality gate](../learning/quality.md) remains authoritative.

## Engineering reference

User research: [Chinmay Govind website](https://cgovind.com), [repository](https://github.com/chinmaygovind/website), [Drive](https://drive.cgovind.com), [accounts](https://github.com/chinmaygovind/website/tree/main/accounts), [deployment](https://github.com/chinmaygovind/website/tree/main/deploy), [skills](https://github.com/chinmaygovind/website/tree/main/.claude/skills). The reference hosts multiple original browser applications with shared identity and live multiplayer. Its Flask/Socket.IO, EC2, Nginx and per-service architecture solves its own requirements; do not copy its stack or topology by default.

Independently inspected [root instructions](https://github.com/chinmaygovind/website/blob/main/CLAUDE.md), [Drive router](https://github.com/chinmaygovind/website/blob/main/drive/CLAUDE.md), [push skill](https://github.com/chinmaygovind/website/blob/main/.claude/skills/push/SKILL.md), and selected passages in [scoring](https://github.com/chinmaygovind/website/blob/main/drive/docs/runs-and-scoring.md) and [testing](https://github.com/chinmaygovind/website/blob/main/drive/docs/testing.md). Useful patterns: scoped task-to-doc routing; independently testable subsystems; explicit invariants and regression history; tests selected by affected subsystem; avoid disrupting unrelated live sessions during deployment; replay validation and physics re-simulation. These are design references, not an audit of the whole codebase or a certification of security. Adapt principles rather than copying code, text, or tooling. Verify license and attribution for any future reuse.

## First-priority game — head-to-head trivia

**User direction (2026-12-12):** Basic competitive trivia is the preferred first game, ahead of Server Tycoon and Strategy Arena. Players select topics, challenge a friend, and each gets 10 questions and 60 seconds to answer them. Wrong answers subtract points. This is the first planned online feature after consolidation, not permission to implement during the current refactor.

Suggested MVP (recommendations, not settled decisions): select one or more supported topics, create a private invite link/code, both players ready up, answer the same ten verified questions within a synchronized round, view final scores and review answers after both finish. No account required for a first private-room prototype if secure short-lived guest sessions suffice. Do not expose the answer key or correct-answer feedback before both players finish. Reuse canonical question IDs and verified educational material, but select short, unambiguous questions suited to timed play; keep competitive results separate from normal Practice progress.

Scoring to review: +100 correct, -25 incorrect, 0 skipped/unanswered; no time bonus initially, ties allowed. With four equally likely options, blind guessing under +100/-25 has positive expected value (+6.25); -100/3 is break-even and -50 discourages guessing, assuming exactly one correct option and uniform guessing. Choose policy explicitly; do not treat these illustrative values as approved. These values, skipping, timing interpretation (60 seconds total per round recommended), readiness/start, question/option order, disconnect behavior, and tie rules need approval. Keep scores virtual. Offer untimed ordinary Practice outside the competitive mode; consider accessibility accommodations in later design.

A local single-player timed round can validate question selection and scoring first, followed by a small authoritative private-room service for friend challenges. Static frontend can remain on GitHub Pages. A backend must validate room membership, immutable question-set/version, server deadline, one accepted answer per question, duplicate requests, scoring and final result; never trust client clocks or scores. Reconnect should restore accepted answers and remaining time. Test negative/zero scores, skips, deadline boundaries, concurrent submissions, stale/duplicate messages, two real browser sessions, mobile and accessibility. Do not build matchmaking, global leaderboards, accounts, chat, paid infrastructure or a general multiplayer framework for the first pilot.

Question-bank readiness is a gate: enough distinct, accurate questions for the selected topics, balanced difficulty and a clean end-of-round explanation experience. Use only explicitly approved, independently verified, suitable questions. Do not bulk-generate questions just to populate trivia; a small curated bank for the initial supported topic is sufficient if it has adequate distinct items and variety.

## First online vertical slice — engineering portfolio objective

Propose (review before implementation): private invite, two guest sessions, readiness, server-authoritative start/deadline, same versioned ten-question set, validated answer submission, idempotent retries, synchronized progress/results, disconnect/rejoin and post-round explanations. Model explicit room states and transitions; establish protocol contract, expiration/cleanup, admission and rate limits, authorization and cross-room isolation. Choose transport and durable state based on requirements, not fashion. Keep normal learning local and the static frontend independent. Start with one small service and testable rules; no microservices, Kubernetes, public matchmaking or account platform by default.

The ordinary static Practice bank exposes answers by design and the GitHub repo is public. Server-authoritative scores prevent trusting client-reported results but cannot prevent a player looking up public questions. For a casual friend MVP document this limitation; stronger competition would require an independently reviewed server-only question distribution strategy and threat model. Never ship round answer keys in browser payloads before the round ends; do not claim cheat-proof play.

Evidence to capture: two independent clients in real rooms, deterministic server scoring, concurrent/duplicate/out-of-order actions, timing boundaries and clock skew, reconnect, room expiration, unauthorized access and input validation. Define measured load-test workload (rooms, concurrent clients, action rate, duration, environment), p50/p95 latency, failures and resource/cost observations; publish only observed numbers. Preserve actual deployment and public demo evidence with clear limits. This is the portfolio differentiator, not feature count or invented scale.

## Other candidate games (research only)

| Idea | Learning mechanic |
| --- | --- |
| Server Tycoon | Manage traffic, servers, caching, queues, failures, latency and budget; potentially reuse existing simulation rules after compatibility review. |
| Strategy Arena | Play repeated dilemma/payoff games against bots, compare strategies and explain equilibrium/cooperation; natural future turn-based multiplayer pilot. |
| Algorithm Dungeon | Navigate graph puzzles with constrained moves/resources; search strategy affects gameplay, not merely terminology. |
| Matrix Shift | Manipulate spatial puzzles with matrix transformations. |
| Model Builder | Make learning decisions with data, model complexity, accuracy and computation tradeoffs. |
| Probability/statistics puzzles | Reason about conditional probability, inference, sampling, risk and expected value. |

Start with one polished browser-only pilot, chosen after researching existing games and observing actual learner needs. Evaluate fun, repeat play, transfer of learning, accessibility, performance and maintenance. Trivia is now the user-prioritized first game. Server Tycoon and Strategy Arena remain promising later candidates, not commitments. Use original mechanics/assets; verify intellectual-property rights. Keep scores virtual, not financial stakes. Initially discover games through Playground/Experiment, linked to relevant concepts; only consider a separate Arcade when volume and usage justify it. No additional top-level navigation now.

## Architecture: adopt principles now, infrastructure later

Keep Next.js/React/TypeScript static export and GitHub Pages. Prefer pure deterministic rules, explicit actions, serializable state, explicit simulated time/seed when randomness matters, separation of rules from rendering, and reproducible scenarios. Preserve existing engines, stable IDs and progress; do not add a universal engine interface or networking abstraction in anticipation of games. Only generalize when real implementations share semantics. Keep game-specific assets/dependencies isolated and loaded on demand.

A future replay format must capture version, initial state/seed and ordered actions if reproducibility is required. Cross-runtime floating-point/time behavior needs tests; determinism alone is not anti-cheat. Competitive outcomes require server-authoritative validation, authenticated/authorized actions, limits on abuse and payloads, and replay verification where justified. Never trust a client-submitted score as authoritative. Preserve anonymous local learning; online identity and synchronization should be optional where feasible.

## Staged online direction

| Stage | Capability | Gate |
| --- | --- | --- |
| A | Single-player browser games, bots, local scores/progress, deterministic challenges | One approved game; no server needed |
| B | Optional shared identity, cross-device persistence, asynchronous challenges and scores | Evidence of demand; privacy, security, cost and data ownership review |
| C | Authenticated private turn-based rooms, invite links, validated moves, reconnect and resync | Proven game loop; state protocol, concurrency and authorization tests |
| D | Real-time cooperative/competitive play | Demonstrated need for low latency; load, abuse, moderation, recovery and operational budget review |

Future options to compare only when needed: Supabase, Firebase, Cloudflare Workers/storage, or a small API for shared features; Socket.IO, Colyseus, Nakama, Durable Objects, managed realtime, or a dedicated WebSocket service for appropriate multiplayer requirements. Verify current pricing/limits, latency, licensing, reliability and compatibility at decision time. No provider selected. GitHub Pages cannot run a persistent backend; static frontend can remain separate. A modular backend may be sufficient before independent game services are necessary. Do not introduce chat, public profiles, matchmaking, ratings, tournaments, spectators or real-time networking merely because the reference has them. Evaluate privacy, moderation and abuse risks before social features.

Choose rendering dependencies only for an approved pilot (native SVG/Canvas first; Phaser/PixiJS/Three.js/React Three Fiber/Matter.js are candidates, not installations). Check bundle impact, accessibility, browser support and licenses. Do not load games or libraries on ordinary lessons unnecessarily.

## Verification and maintainability

Reuse Vitest/Playwright/CI: deterministic rule transitions, independent expected outcomes, replay/scoring invariants, edge cases, keyboard/touch, responsive layouts, reduced motion, both themes, cross-browser and performance checks. When multiplayer exists, add protocol/state validation, malicious/invalid actions, duplicate or reordered messages, disconnect/reconnect, concurrent turns and load tests. Keep target checks fast during development and full release gates intact. Do not copy the reference's deploy policy or weaken our existing review/CI gates.

AGENTS.md routes tasks to existing skills and scoped docs. Future game-specific skill/document is warranted after a real pilot establishes repeatable conventions, not before. Record regressions next to their subsystem; avoid duplicating architecture decisions. Research and design can proceed only within separately authorized scope. No game, account, backend, paid service or public preview is authorized by this planning record.
