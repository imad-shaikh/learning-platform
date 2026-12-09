# Learning Platform

Temporary repository name for the separate educational engineering platform.

This repository has an independent Git history and an independent GitHub Pages deployment.

## Current state

- Next.js + React + TypeScript + Tailwind CSS static-export foundation with the Learn → Experiment → Practice product loop.
- Temporary centralized branding lives in `lib/brand.ts`; topic taxonomy lives in `lib/topics.ts`.
- Existing educational articles remain under `content/articles/` with descriptive filenames, stable IDs, dates, images, and legacy URL mappings.
- `content/manifest.ts` discovers article files at build time and validates IDs, slugs, metadata, tags, local images, and optional sources/provenance; `lib/content.ts` derives metadata and renders article Markdown/MDX content.
- Learn is a searchable article library; Playground and Practice are browsable libraries with stable module routes and responsive editorial/application-style surfaces with light/dark themes.
- Topic hubs and the Load Balancing, Caching, and Binary Search Trees articles connect to available simulation and review-question experiences through `lib/modules.ts`; the homepage uses the deterministic pathfinding engine for a compact interactive preview.
- The first complete module is Load Balancing: article bridge, deterministic Playground simulation, seven reusable review questions, an engineering challenge, and local completion tracking.
- The Caching module adds a deterministic LRU cache engine, six reusable review questions, local practice progress, and a full Playground simulator; missing article thumbnails use topic-specific SVG illustrations.
- The Binary Search Trees module adds a deterministic pure TypeScript tree engine, insert/search/delete and depth-first traversal plans, a keyboard-accessible insertion challenge, 12 reusable review questions, local challenge progress, and an original SVG illustration.
- GitHub Actions CI and GitHub Pages deployment are independent of the personal website.

## Local commands

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run test
pnpm run test:smoke
pnpm run test:smoke:chromium
pnpm run test:smoke:release
pnpm run build
```

The production build uses Next.js static export and writes to `out/`. GitHub Pages is configured to publish that output from this repository's `main` branch.

Routine CI runs Chromium. The release smoke command runs the functional suite in Chromium, Firefox, and WebKit. Visual baselines are intentionally Chromium-only, platform-specific, and cover the homepage, Learn, article, Playground library and visualizers, Practice, and quiz at desktop/mobile sizes in both themes. Failed browser tests retain screenshots, video, and traces.

## Architecture and conventions

- `content/articles/` contains repository-owned Markdown/MDX. Filenames are human-readable source slugs; existing `internalName` values preserve legacy numeric identities, while new articles may use a descriptive `id` or derive it from the filename.
- `content/manifest.ts` discovers and validates files automatically, so adding an ordinary article does not require a page or inventory edit. Optional `sources` and `assetProvenance` frontmatter preserve attribution and licensing context.
- `lib/modules.ts` is the small module registry connecting an article to an available simulator and question bank.
- Simulation engines under `lib/` and question data under `content/questions/` remain independent of React rendering.
- `components/review-quiz.tsx` and `lib/progress.ts` provide shared review behavior and local progress persistence.
- `app/sitemap.ts`, `app/robots.ts`, and page metadata provide static discovery and canonical URLs for the GitHub Pages base path.

## Adding learning material

- Article: create `content/articles/<descriptive-slug>.md` or `.mdx` with `title`, `description`, `pubDate`, and `tags`. Keep an existing `internalName` for legacy numeric IDs, or add a unique lowercase kebab-case `id` for a new article; if neither is present, the filename slug becomes the ID. Add `heroImage`, `sources`, or `assetProvenance` when applicable. Build-time discovery adds it to Learn, search, topic filtering, routes, metadata, and sitemap automatically. Keep existing `/learn/<id>/` URLs stable.
- Question bank: create `content/questions/<module-id>.ts` exporting `ReviewQuestion[]`, then add the questions and article relationship to one `lib/modules.ts` registry entry. Reuse `ReviewQuiz`, `lib/progress.ts`, and the generic `/practice/<module-id>/` route.
- Visualizer: add a pure TypeScript engine under `lib/` with unit tests, then connect it through an existing Playground module page and registry entry; keep React responsible only for controls and presentation.
- Complete module: add the article, engine, question bank, module registry links, related-content links, local progress behavior, targeted unit tests, browser journey coverage, and appropriate visual/accessibility coverage. Verify typecheck, units, static export, Chromium, and release cross-browser smoke before marking it complete.

The BST reference module validated this workflow without a new framework abstraction: add one article and original/provenance metadata, add one pure engine and unit tests, add one question bank, add one registry entry and one visualizer route, then extend the shared smoke/accessibility/visual suites. The only manual work beyond those files was updating the topic taxonomy and replacing tests that intentionally asserted the old topic/module counts; ordinary future articles still require no page or inventory edit.

## Development and release workflow

Read `NOW.md` before substantial work, then inspect the relevant source and `docs/decisions.md`. Use `website-v2` for development and keep `main` release-only. Before a meaningful change, run typecheck, unit tests, the browser smoke suite, the static build, and `git diff --check`; review the diff for sensitive information. Push verified commits, wait for branch and pull-request CI, and release to `main` only after the exact candidate passes. The Pages workflow then builds `out/`, deploys it, and verifies the public site.

The Binary Search Trees module is the first post-stabilization reference module and is released only after its complete Learn → Experiment → Practice journey is verified. The full pathfinding visualizer and broader DSA expansion remain deferred.
