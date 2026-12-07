# NOW.md

Updated: 2026-12-06

## Current work

- Release the verified homepage simplification and complete Load Balancing module to main; verify the resulting Pages deployment and public website before marking the release complete.
- Continue the roadmap with content preservation and exported-site quality gates. Initial metadata/image and all-article rendering coverage is included in this release.
- Product loop: **Learn → Experiment → Practice**. Stackwise remains the working brand; trademark, domain, and handle checks remain pending.

## Verification evidence

- Candidate d9a395e passed remote CI run 47745746520: typecheck, 12 unit tests, production static export, and browser tests under `/learning-platform/`.
- Local typecheck, unit tests, and diff checks pass. Local production/browser execution is restricted by sandbox port permissions; remote CI supplies that evidence.
- Final candidate CI and post-merge public-site verification must pass before completion.

## Blockers

- None; routine releases are authorized under AGENTS.md and D-031.
