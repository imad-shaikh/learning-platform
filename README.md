# stkwise

stkwise is an engineering learning platform for students, developers, and technical interview preparation. Learn through articles, experiment with deterministic simulations, and practice with reusable question banks. The homepage offers a compact pathfinding demo. Load Balancing, Caching, and Binary Search Trees are complete learning modules. [Live site](https://imad-shaikh.github.io/learning-platform/)

## Architecture

- Next.js, React, TypeScript, Tailwind CSS, and Markdown/MDX. The application is a static export with browser-local progress.
- `content/manifest.ts` discovers and validates articles. `lib/content.ts` renders articles and derives metadata. Topic and brand configuration live in `lib/topics.ts` and `lib/brand.ts`.
- `lib/modules.ts` connects articles, visualizers, and question banks. The registry drives related links and contextual navigation. Simulation engines live under `lib/` and question banks under `content/questions/`.
- Shared semantic tokens live in `app/globals.css`. The root layout applies dark by default before the first paint and honors saved light/dark preferences across pages. The homepage layers retain their own layout and illustration styles.
- `components/module-context-nav.tsx` provides the sticky concept switcher above each learning workspace. `components/visualizer-workspace.tsx` provides the shared Playground layout. `lib/use-quiz-session.ts` powers Practice and the inline lesson and Playground checks. Practice lesson references render from canonical sections through the server-side MDX pipeline.
- GitHub Actions and Pages are independent of the personal website. Pages builds `out/` from `main` for `/learning-platform/`. Canonicals, sitemap, and robots configuration are generated statically.

## Setup and checks

Use Node.js 22 and pnpm 10, matching branch CI. See [AGENTS.md](AGENTS.md) for engineering and release rules.

```bash
pnpm install --frozen-lockfile
pnpm run dev
pnpm run typecheck
pnpm run test
pnpm exec playwright install chromium firefox webkit
pnpm run test:smoke:chromium
NEXT_PUBLIC_BASE_PATH=/learning-platform pnpm run build
```

For release verification, serve `out/` under `/learning-platform/` and run `BASE_URL=http://127.0.0.1:3000/learning-platform/ pnpm run test:smoke:release`. Use the same command with the public base URL to check a deployment. Routine CI runs Chromium. Release checks include Firefox and WebKit behavior. Chromium visual baselines are platform-specific and cover representative desktop and mobile pages in both themes. Failures retain screenshots, video, and traces.

## Contributing learning material

Use a development branch and check [NOW.md](NOW.md) for active scope.

1. **Article** — Add `content/articles/<slug>.md` or `.mdx` with `title`, `description`, `pubDate`, and `tags`. Preserve existing numeric `internalName` values and public URLs. A new article may specify a unique kebab-case `id` or use the filename slug by default. Add `heroImage`, `sources`, and `assetProvenance` as applicable. Discovery supplies the article route, Learn search and topic membership, metadata, and sitemap.
2. **Question bank** — Export `ReviewQuestion[]` from `content/questions/<module-id>.ts` and link it to the lesson in one `lib/modules.ts` entry. The generic Practice route supplies grading and progress.
3. **Visualizer** — Add a tested engine under `lib/`, a Playground route using the shared workspace, and the simulator URL to that same registry entry.
4. **Complete module** — Combine the three pieces, then verify related navigation, technical accuracy, accessibility, responsive behavior, and saved progress. The BST reference module needed one registry entry and one visualizer route. A topic-taxonomy edit is only needed for a new subject.
