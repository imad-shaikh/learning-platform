# NOW.md

Updated: 2026-12-06

## Current work

- Review the verified homepage journey milestone before selecting the next learning module.
- Product loop: **Learn → Experiment → Practice**.
- Working brand: Stackwise, centralized in `lib/brand.ts`; trademark, domain, and social-handle checks remain pending.

## Verified baseline

- PR #1 merged as d638d4e after exact-candidate push and PR CI passed (47745954813, 47745961507).
- Pages deployment and public-site verification passed in run 47746102765 for d638d4e.
- Public browser coverage: homepage/navigation; all 23 article routes and images; simulation controls; review answer feedback and progress after reload; mobile overflow; theme switching; base paths and direct navigation.
- Manual public-site review confirmed light/dark rendering, mobile homepage, loaded AWS article images under the project base path, simulation stepping, and persisted review progress.
- Initial roadmap preservation gates cover stable IDs, publication metadata, local image files, and every article's browser rendering.
- Follow-up correction: sort lessons by parsed publication date and remove the unimplemented Saved collection label. CI and public-site checks remain required for this release and every routine milestone.
- Candidate d9a395e passed remote CI run 47745746520: typecheck, 12 unit tests, production static export, and browser tests under `/learning-platform/`.
- Local typecheck, unit tests, and diff checks pass. Local production/browser execution is restricted by sandbox port permissions; remote CI supplies that evidence.
- Independent repository, GitHub Pages deployment, preserved content, and stable article IDs are intact.
- Load Balancing article `020` connects to deterministic Playground and Practice experiences.
- CI passes on Ubuntu 24.04 with Chromium install and browser smoke tests.
- Homepage UI uses the real load-balancing model as its primary visual signal.
- Homepage now prioritizes topics and featured lessons with a restrained, content-first hierarchy.
- The new homepage-to-topic-to-article-to-Playground-to-Practice journey passes locally, including browser back navigation.
- Local `/learning-platform/` static-export smoke tests pass after the journey test was made base-path relative.
- Replacement remote CI for the current candidate must pass before completion.

## Blockers

- None.
