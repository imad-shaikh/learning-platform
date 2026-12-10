# AGENTS.md

This is the public Next.js learning-platform repository. Keep it focused on educational content and safe for routine agent work.

## Context loading

- Before substantial work, read `NOW.md`. Trivial actions may skip it. Read `WORKLOG.md` when selecting future work, `COMPLETED.md` for history, and `docs/decisions.md` when rationale matters.
- Inspect relevant source and content before editing. Do not load unrelated documentation.

## Project facts

- The current foundation uses Next.js, React, TypeScript, Tailwind CSS, MDX, and static export.
- Educational articles are under `content/articles/`; descriptive filenames are source slugs, existing `internalName` values preserve legacy numeric IDs, and new articles may use stable slug IDs.
- `content/manifest.ts` discovers and validates article files at build time; `lib/content.ts` derives metadata from frontmatter.
- `lib/brand.ts` owns temporary product branding and navigation labels.
- `pnpm run typecheck`, `pnpm run test`, `pnpm run test:smoke:chromium`, `pnpm run test:smoke:release`, and `pnpm run build` are the local verification commands.
- `.github/workflows/ci.yml` validates pushes and pull requests; `.github/workflows/deploy.yml` publishes static output to this repository’s GitHub Pages site.

## Working rules

- Keep this repository focused on the learning platform; do not import unrelated personal or private material.
- Reuse open-source layout ideas and individual components when useful; do not replace the repository with a complete template without approval.
- Preserve transferred article content, dates, IDs, image filenames, and future URL mappings.
- Preserve the static `/learning-platform/` base path in local and CI builds.
- Keep brand configuration centralized and keep question data and simulation logic independent from UI rendering.
- Connect available Learn, Experiment, and Practice surfaces through the shared module registry; never link to unavailable features or invent empty topic content.
- Keep homepage demonstrations lightweight and action-driven; put comprehensive controls, metrics, and configuration in Playground.
- Use the shared Playground workspace and one collapsible visualizer navigator. Keep configuration and controls in the workspace. During visualizer changes, inspect renders during real operations and verify canvas and control bounds at narrow and wide widths.
- Keep public UI restrained and content-first: prefer clear navigation, readable type, useful educational state, and one strong action over oversized headings, repeated marketing copy, decorative labels, numbered cards, or ornamental sections.
- Use the shared visual language: neutral sans-serif UI type, serif only for editorial article content, consistent tokens, calm borders/radii, and accessible light/dark states. Reuse existing components and tokens before adding page-specific styles.
- Use native Codex capabilities and one agent for routine work. Delegate only when independent work or review provides meaningful value.
- Prefer existing skills; do not install entire collections, global packages, or create custom agent roles prematurely.

## Documentation and verification

- Update affected status files and decisions when scope, work, or rationale changes. Move tasks between `NOW.md`, `WORKLOG.md`, and `COMPLETED.md`; do not duplicate them.
- Distinguish brainstorming, proposed decisions, approved requirements, and implemented work. Implement approved scope; make routine engineering decisions within it without unnecessary confirmation. Request approval for major architectural changes, destructive operations, paid services, or consequential product decisions.
- When work or a decision changes, update the owning documentation, remove stale or redundant statements, and keep the tracking files concise.
- Before marking work complete, run appropriate verification, review the diff for sensitive information, and record evidence. For meaningful code changes, run `pnpm run typecheck`, `pnpm run build`, relevant unit/browser checks, and `git diff --check`.
- Verify relevant checks locally before pushing. When a failure is CI-specific, reproduce it in the matching runner or dependency environment where practical before changing code or configuration.
- Investigate the root cause and inspect logs, traces, screenshots, or diffs before retrying or updating baselines. Never weaken tests, bypass checks, or regenerate visual baselines without reviewing the actual render.
- After each push, check the exact remote workflow result before starting dependent work. Batch related verified changes when practical to avoid unnecessary duplicate push and pull-request runs.

Private instructions and contact information stay outside this public repository.

## Content quality

- Articles are technically accurate, clearly explained, illustrated when useful, attributed where appropriate, and carry consistent metadata, stable IDs, and working related links.
- Visualizers use deterministic logic independent of React, expose accessible responsive interactions, and include focused behavior tests.
- Question banks use unique IDs, accurate explained answers, compatible progress persistence, completion behavior, and incorrect-answer review where applicable.
- Mark content or module work complete only after the appropriate typecheck, unit, browser, build, accessibility, and diff checks pass.

## Release policy

- Stackwise lives only in `imad-shaikh/learning-platform`; never modify the independent Astro portfolio repository from this project.
- Commit and push frequently during development. Keep unfinished and experimental functionality on development branches.
- Release verified, stable milestones to `main` without requesting approval for routine releases. Verify successful remote CI for the exact candidate commit before merging; never bypass failing quality checks or force-push `main`.
- After merging, verify the Pages deployment for the merged commit and the actual public website at https://imad-shaikh.github.io/learning-platform/.
- Verify homepage/navigation, article rendering/images, load balancing, implemented review/progress behavior, mobile layout, both themes, base paths, and direct page navigation. Advertise only working functionality.
- Record verification evidence and any limitations in status documents. Continue the existing roadmap through small, frequent releases that can be reviewed publicly.
