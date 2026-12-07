# NOW.md

Updated: 2026-12-06

## Current work

- Continue incremental releases from the deployed Stackwise baseline. Next roadmap work: extend preservation checks with content snapshots and URL mappings, then evaluate accessibility and performance gates.
- Keep unfinished capabilities off main. Product loop: **Learn → Experiment → Practice**.
- Stackwise remains the working brand; trademark, domain, and handle checks remain pending.

## Verified baseline

- PR #1 merged as d638d4e after exact-candidate push and PR CI passed (47745954813, 47745961507).
- Pages deployment and public-site verification passed in run 47746102765 for d638d4e.
- Public browser coverage: homepage/navigation; all 23 article routes and images; simulation controls; review answer feedback and progress after reload; mobile overflow; theme switching; base paths and direct navigation.
- Manual public-site review confirmed light/dark rendering, mobile homepage, loaded AWS article images under the project base path, simulation stepping, and persisted review progress.
- Initial roadmap preservation gates cover stable IDs, publication metadata, local image files, and every article's browser rendering.
- Follow-up correction: sort lessons by parsed publication date and remove the unimplemented Saved collection label. CI and public-site checks remain required for this release and every routine milestone.

## Blockers

- None.
