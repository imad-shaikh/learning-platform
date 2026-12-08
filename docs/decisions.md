# Decisions

Durable decisions for the separate learning-platform repository. Current work belongs in `NOW.md`; future work belongs in `WORKLOG.md`.

| ID | Status | Decision | Why / revisit when |
| --- | --- | --- | --- |
| D-014 | Approved | Use Next.js with React, TypeScript, Tailwind CSS, and MDX for Blog V2. | The platform needs a foundation for interactive learning features. |
| D-015 | Approved | Selectively reuse open-source editorial layouts, application components, and design patterns. | Continue evaluating patterns without replacing the repository with a complete template. |
| D-016 | Approved | Build a static interactive engineering learning platform organized as Learn → Experiment → Practice. | Grow from preserved educational content before adding advanced learning features. |
| D-017 | Approved | Keep question data and simulation logic independent from UI rendering. | Enables reuse across articles, practice, and playground experiences. |
| D-018 | Approved | Use free static GitHub Pages hosting initially with no paid services or runtime backend. | Keeps the first platform operationally simple. |
| D-019 | Approved | Preserve existing articles, publication dates, URLs, images, and stable content IDs. | The separate repository must retain the educational value of the existing site without importing personal-site data. |
| D-020 | Implemented | Develop the platform in its own repository with independent Git history, CI, and Pages deployment. | Keeps the platform’s history, hosting, and release workflow independent. |
| D-021 | Approved | Use Stackwise as the working platform brand, with clean editorial articles and application-like Practice and Playground surfaces. | Branding remains centralized; trademark, domain, social-handle, and final visual identity checks remain pending. |
| D-022 | Approved | Keep the platform in one Next.js repository for the initial release. | Avoids premature application decomposition. |
| D-023 | Approved | Make one complete learning module—article, simulation, and review questions—the first major milestone. | Validates the core learning loop before broader capabilities. |
| D-024 | Implemented | Transfer only reusable educational content and public planning material; exclude unrelated or private material. | Preserves privacy and keeps repository ownership clear. |
| D-025 | Implemented | Use a derived content manifest plus MDX rendering for the transferred articles. | Keeps frontmatter as the metadata source of truth while allowing editorial components and future MDX enhancements. |
| D-026 | Implemented | Stop this milestone at a reviewable visual foundation; defer advanced learning, accounts, analytics expansion, and social automation. | Validates the product loop and design language before building the load-balancing module. |
| D-027 | Implemented | Pin CI to `ubuntu-24.04` while retaining Playwright Chromium installation and browser smoke tests. | The current `ubuntu-latest` image resolves to Ubuntu 26.04, which Playwright 1.55 rejects during dependency installation. Revisit when the Playwright version and runner support Ubuntu 26.04. |
| D-028 | Implemented | Keep the Load Balancing simulation deterministic, pure TypeScript, and independent from React; advance simulated time in fixed steps and make capacity, failure, recovery, and bounded-queue behavior explicit. | This keeps the model testable and reusable across future Playground, article, and Practice surfaces. |
| D-029 | Implemented | Use the installed `frontend-design` skill for substantial UI work; prefer the official OpenAI frontend skill when it becomes available, with the linked Anthropic skill as the current focused fallback. | The requested OpenAI `frontend-skill` is absent from the current curated index; do not install a full skill collection. |
| D-030 | Approved | Prefer restrained, content-first UI: use calm type, clear discovery, one prominent action, and real educational state; avoid promotional loop sections, repetitive labels, decorative numbering, and ornamental replacements. | Keeps Stackwise useful as an educational resource rather than a SaaS marketing page. |
| D-031 | Implemented | Release verified stable milestones to `main` autonomously, with frequent development pushes and incremental public releases. | Check remote CI for the exact candidate before merge, then verify Pages deployment and the public site. Keep experiments off main; never force-push main or bypass failing checks. Approval remains required for major architecture, destruction, paid services, and consequential product decisions. The Astro portfolio remains independent and untouched. |
| D-032 | Approved | Use a small shared module registry to connect stable article IDs with available simulations and question banks; topic hubs show only registered modules. | Keeps cross-surface links consistent and prevents dead-end or fabricated feature links as the platform grows. |
| D-033 | Approved | Design the primary user journey as Learn → Experiment → Practice, while allowing entry from any of the three experiences and providing a meaningful next step when one exists. | Makes the product loop discoverable without adding unnecessary intermediate library pages while only one module exists. |
| D-034 | Approved | Reuse the deterministic load-balancing engine for a compact homepage mini-demo; expose only traffic, server count, play/pause, reset, and a link to the full Playground. | Gives visitors immediate educational feedback while keeping advanced controls and metrics in the application experience. |
| D-035 | Implemented | Use the deterministic cache engine for both a lightweight homepage demonstration and the comprehensive Caching Playground; the homepage exposes item requests and essential feedback, while Playground owns capacity, history, metrics, and eviction detail. | Keeps the homepage focused on visual understanding and direct interaction without duplicating simulation logic or turning the landing page into a monitoring dashboard. |
| D-036 | Implemented | Add Caching as the second complete learning module, using article `019`, a reusable LRU cache engine, independent review questions, and local module progress through the shared registry. | Extends Learn → Experiment → Practice while preserving stable content IDs and keeping simulation/question logic independent from React rendering. |
| D-037 | Approved | Treat the next frontend milestone as a cohesive visual-system redesign across Homepage, Learn, Article, Playground, Visualizer, and Practice, but keep broad implementation on `website-v2` until one or two proposed directions are reviewed and approved. | Stops page-by-page patching while preserving the current Next.js foundation, product loop, modules, content, and release safety. |
| D-038 | Implemented | Keep article-card media constrained to its frame, scope Practice supporting copy as body text, scope Playground module copy explicitly, and add consistent sidebar spacing. | Fixes observed overlap, inherited typography, and cramped mobile labels without changing the approved visual identity. |
| D-039 | Implemented | Install OpenAI’s Frontend App Builder skill and project-scoped Impeccable tooling for this design milestone; use them as targeted workflows alongside the existing frontend-design fallback, not as a reason to install unrelated collections. | Provides concept-first design review, deterministic UI audits, and ongoing quality checks while keeping the application framework and codebase unchanged. |
| D-040 | Approved | Use the Editorial Learning Studio visual language: restrained sans-serif UI typography, serif article prose only, a neutral header, shared tokens, calm surfaces, accessible light/dark themes, and content-first hierarchy across the application. | Carries the clearer mobile language across desktop without another full redesign; revisit only if real user testing shows a usability problem. |
| D-041 | Implemented | Make Learn, Playground, and Practice browsable libraries backed by the shared module registry; give available modules stable visualizer and question-bank URLs, and keep the homepage pathfinding interaction a compact engine-backed curiosity demo. | Improves discovery and prevents dead ends while reserving full pathfinding controls for the dedicated Playground milestone. |
| D-042 | Implemented | Use one shared review-quiz and module-progress model for caching and load balancing, storing attempted, correct, and incorrect results with compatible legacy migration. | Prevents module-specific drift and lets future registered question banks reuse grading, completion, review, and Practice-library behavior. |
| D-043 | Implemented | Treat repository-owned MDX as trusted input, while enforcing content IDs, metadata, links, question structure, and unsafe-markup boundary checks in tests. | Keeps static MDX rendering safe and makes preservation checks scale beyond the current article count. |
| D-044 | Approved | Stabilize and review the existing foundation before expanding educational content or adding the full pathfinding visualizer. | Keeps release-readiness findings visible and prevents content expansion from masking foundational issues. |
| D-045 | Proposed | Make one complete binary search tree module the next milestone after product approval, then evaluate a project-specific content-creation skill from the proven workflow. | Tests registry, visualizer, question, progress, and content-production reuse before broader expansion; not active yet. |
| D-046 | Implemented | Generate sitemap, robots, canonical URLs, and favicon links from one base-path-aware site URL helper. | Keeps static GitHub Pages discovery and metadata correct without introducing a runtime backend. |
| D-047 | Implemented | Use descriptive kebab-case article filenames as source slugs while keeping the numeric `internalName` as stable content identity and preserving legacy `/learn/<id>/` routes. Discover and validate article files automatically at build time. | Separates maintenance-friendly source names from public identity; revisit only if descriptive public URLs are later approved. |
| D-048 | Implemented | Run Chromium browser tests in routine CI, run functional smoke tests in Chromium/Firefox/WebKit for releases, and keep inspected, platform-specific Chromium visual baselines for representative page types, themes, and viewport sizes. | Provides repeatable quality gates without making every CI run cross-browser or accepting visual differences automatically; regenerate a platform baseline only after inspecting the actual render. |
| D-049 | Implemented | Support optional `sources` and `assetProvenance` article metadata, validate it when present, and use a neutral illustration fallback for new articles without a mapped asset. | Keeps attribution/licensing information available and reduces manual illustration mapping for ordinary additions. |

## Status vocabulary

- `Proposed` — candidate decision awaiting approval.
- `Approved` — scope or behavior is authorized.
- `Implemented` — approved work is complete and verified.
- `Deferred` — intentionally not active.

## Selected skill references

- [Systematic debugging](https://github.com/obra/superpowers/tree/main/skills/systematic-debugging)
- [Verification before completion](https://github.com/obra/superpowers/tree/main/skills/verification-before-completion)
- [TDD](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd)
- [Prototype](https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype)
- [Retro](https://github.com/mattpocock/skills/tree/main/skills/engineering/retro)
- [Frontend design fallback](https://github.com/anthropics/skills/tree/main/skills/frontend-design)
- [OpenAI Frontend App Builder](https://github.com/openai/plugins/tree/main/plugins/build-web-apps/skills/frontend-app-builder)
- [Impeccable](https://github.com/pbakaus/impeccable)
