# Learning Platform

Temporary repository name for the separate educational engineering platform.

This repository has an independent Git history and is intentionally separate from [the personal Astro website](https://github.com/imad-shaikh/imad-shaikh.github.io). The personal website remains the source of truth for the live portfolio, existing deployment, and ongoing article publishing during Blog V2 development.

## Current state

- Minimal Next.js + React + TypeScript + Tailwind CSS static-export foundation.
- Existing educational articles transferred under `content/articles/` using their stable numeric IDs.
- Referenced educational images transferred under `public/` without personal profile or contact assets.
- Template selection and visual brand identity are still pending.
- GitHub Actions CI and GitHub Pages deployment are independent of the personal website.

## Local commands

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run build
```

The production build uses Next.js static export and writes to `out/`. GitHub Pages is configured to publish that output from this repository's `main` branch.
