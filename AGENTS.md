# AGENTS.md

This is the separate public Next.js learning-platform repository. Keep it independent from the personal Astro website and safe for routine agent work.

## Context loading

- Before substantial work, read `NOW.md`. Read `WORKLOG.md` when selecting future work, `COMPLETED.md` for history, and `docs/decisions.md` when rationale matters.
- Inspect relevant source and content before editing. Do not load unrelated documentation.

## Project facts

- The current foundation uses Next.js, React, TypeScript, Tailwind CSS, and static export.
- Educational articles are under `content/articles/`; numeric filenames are stable content IDs.
- `pnpm run typecheck` and `pnpm run build` are the local verification commands.
- `.github/workflows/ci.yml` validates pushes and pull requests; `.github/workflows/deploy.yml` publishes static output to this repository’s GitHub Pages site.

## Working rules

- Do not modify the original Astro repository from this checkout. Preserve its branches, remote, content, and production deployment.
- Do not choose or install a website template until explicitly approved. The current page is only a neutral foundation.
- Preserve transferred article content, dates, IDs, image filenames, and future URL mappings.
- Keep brand configuration centralized and keep question data and simulation logic independent from UI rendering.
- Use native Codex capabilities and one agent for routine work. Delegate only when independent work or review provides meaningful value.
- Prefer existing skills; do not install entire collections, global packages, or create custom agent roles prematurely.

## Documentation and verification

- Update affected status files and decisions when scope, work, or rationale changes. Move tasks between `NOW.md`, `WORKLOG.md`, and `COMPLETED.md`; do not duplicate them.
- Make routine engineering decisions within approved scope. Ask only when a choice changes scope, public behavior, data handling, external systems, or an unresolved requirement.
- Before marking work complete, run the relevant checks, review the diff for sensitive information, and record evidence. For meaningful code changes, run `pnpm run typecheck`, `pnpm run build`, and `git diff --check`.

Private instructions and personal contact information stay outside this public repository.
