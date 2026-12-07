# NOW.md

Updated: 2026-12-06

## Current work

- Review the verified homepage journey milestone before selecting the next learning module.
- Product loop: **Learn → Experiment → Practice**.
- Working brand: Stackwise, centralized in `lib/brand.ts`; trademark, domain, and social-handle checks remain pending.

## Verification evidence

- Candidate d9a395e passed remote CI run 47745746520: typecheck, 12 unit tests, production static export, and browser tests under `/learning-platform/`.
- Local typecheck, unit tests, and diff checks pass. Local production/browser execution is restricted by sandbox port permissions; remote CI supplies that evidence.
- Independent repository, GitHub Pages deployment, preserved content, and stable article IDs are intact.
- Load Balancing article `020` connects to deterministic Playground and Practice experiences.
- CI passes on Ubuntu 24.04 with Chromium install and browser smoke tests.
- Homepage UI uses the real load-balancing model as its primary visual signal.
- Homepage now prioritizes topics and featured lessons with a restrained, content-first hierarchy.
- The new homepage-to-topic-to-article-to-Playground-to-Practice journey passes locally, including browser back navigation.
- Final candidate CI and post-merge public-site verification must pass before completion.

## Blockers

- None; routine releases are authorized under AGENTS.md and D-031.
