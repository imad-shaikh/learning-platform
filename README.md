# Learning Platform

Temporary repository name for the separate educational engineering platform.

This repository has an independent Git history and an independent GitHub Pages deployment.

## Current state

- Next.js + React + TypeScript + Tailwind CSS static-export foundation with the Learn → Experiment → Practice product loop.
- Temporary centralized branding lives in `lib/brand.ts`; topic taxonomy lives in `lib/topics.ts`.
- Existing educational articles remain under `content/articles/` with stable numeric IDs, dates, images, and future URL mappings.
- `content/manifest.ts` is the stable content inventory; `lib/content.ts` derives metadata and renders article Markdown/MDX content.
- Learn is a searchable article library; Playground and Practice are browsable libraries with stable module routes and responsive editorial/application-style surfaces with light/dark themes.
- Topic hubs and the Load Balancing and Caching articles connect to available simulation and review-question experiences through `lib/modules.ts`; the homepage uses the same deterministic cache engine for a compact interactive preview.
- The first complete module is Load Balancing: article bridge, deterministic Playground simulation, seven reusable review questions, an engineering challenge, and local completion tracking.
- The Caching module adds a deterministic LRU cache engine, six reusable review questions, local practice progress, and a full Playground simulator; missing article thumbnails use topic-specific SVG illustrations.
- GitHub Actions CI and GitHub Pages deployment are independent of the personal website.

## Local commands

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run test
pnpm run test:smoke
pnpm run build
```

The production build uses Next.js static export and writes to `out/`. GitHub Pages is configured to publish that output from this repository's `main` branch.
