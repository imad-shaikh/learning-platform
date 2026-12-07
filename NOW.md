# NOW.md

Updated: 2026-12-07

## Current work

- Review the proposed cohesive visual direction before broad redesign work begins.
- Product loop: **Learn → Experiment → Practice**.
- Working brand: Stackwise, centralized in `lib/brand.ts`; trademark, domain, and social-handle checks remain pending.

## Verified baseline

- PR #1 merged as d638d4e after exact-candidate push and PR CI passed (47745954813, 47745961507).
- Pages deployment and public-site verification passed in run 47746102765 for d638d4e.
- Public browser coverage: homepage/navigation; all 23 article routes and images; simulation controls; review answer feedback and progress after reload; mobile overflow; theme switching; base paths and direct navigation.
- Manual public-site review confirmed light/dark rendering, mobile homepage, loaded AWS article images under the project base path, simulation stepping, and persisted review progress.
- Initial roadmap preservation gates cover stable IDs, publication metadata, local image files, and every article's browser rendering.
- Follow-up correction: sort lessons by parsed publication date and remove the unimplemented Saved collection label. CI and public-site checks remain required for this release and every routine milestone.
- Candidate `76cf078` passed remote CI run `47757336366`: typecheck, 16 unit tests, production static export, Chromium install, and 5 browser smoke tests under `/learning-platform/`.
- Release merge `2134f47` passed main CI run `47757743284` and Pages deployment/public verification run `47757743128`.
- Public smoke verification against `https://imad-shaikh.github.io/learning-platform/` passed all 5 browser tests.
- Independent repository, GitHub Pages deployment, preserved content, and stable article IDs are intact.
- Load Balancing article `020` connects to deterministic Playground and Practice experiences.
- CI passes on Ubuntu 24.04 with Chromium install and browser smoke tests.
- Homepage UI uses the real load-balancing model as its primary visual signal.
- Homepage now prioritizes topics and featured lessons with a restrained, content-first hierarchy.
- The new homepage-to-topic-to-article-to-Playground-to-Practice journey passes locally, including browser back navigation.
- Local `/learning-platform/` static-export smoke tests pass after the journey test was made base-path relative.
- Caching now has a deterministic engine, reusable questions, article/module links, local practice progress, and a full Playground route.
- The homepage cache preview reuses the same engine and keeps advanced metrics/configuration in Playground.
- Branch CI passed for `c6c3967` in run `47764007519`; release merge `9555fbb` passed main CI `47764333901` and Pages deployment/public verification `47764333941`.
- Independent public smoke verification passed all 6 browser tests against `https://imad-shaikh.github.io/learning-platform/`.
- Stage 1 layout fixes are released in `763104d`; main CI `47933677452`, Pages deployment/public verification `47933677504`, and an independent public six-test smoke run passed.

## Blockers

- Broad redesign is intentionally waiting for visual-direction approval.
