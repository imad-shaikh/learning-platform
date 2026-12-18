# stkwise

stkwise is an engineering learning platform for students, developers, and technical interview preparation. Learn through articles, experiment with deterministic simulations, and practice with reusable question banks. The homepage offers a compact pathfinding demo. The repository includes Caching, Load Balancing, and Binary Search Trees modules. The public export includes only lessons with a reviewed revision in the publication catalog. [Live site](https://imad-shaikh.github.io/learning-platform/)

For project documentation and authoring skills, see the [documentation map](docs/README.md).

## Architecture

- Next.js, React, TypeScript, Tailwind CSS, and Markdown/MDX. The application is a static export with browser-local progress.
- `content/manifest.ts` discovers and validates authoring sources. `content/catalog.ts` drives public routes, discovery, sitemap, and contextual references from revision approvals in `content/publication.ts`. The draft catalog stays available to authors and regression tests. Topic and brand configuration live in `content/topics.ts` and `shared/site/brand.ts`.
- `content/modules.ts` connects lessons, visualizers, and question banks. Navigation receives module summaries and stable IDs for saved progress. Each workspace receives its active question set. Simulation engines and their domain-specific views live under `features/simulations/`. The homepage owns the pathfinding demo and consumes its pure grid engine. Question banks live under `content/questions/`.
- Shared semantic tokens live in `app/globals.css`. The application uses a dark shell. The root layout initializes the saved reading theme before paint for lessons and Formula Reference. The homepage layers retain their own layout and illustration styles.
- `features/learning-navigation/module-context-nav.tsx` provides the sticky concept switcher above each learning workspace. `features/playground/visualizer-workspace.tsx` provides the shared Playground layout. `features/assessment/` owns grading, quiz UI and browser progress shared by Learn, Playground and Practice. Practice lesson references render from canonical sections through the server-side MDX pipeline.
- `app/` owns route entry points. `features/home/` owns the homepage demos. `shared/` owns site infrastructure and reusable UI primitives. See [dependency boundaries](docs/engineering/decisions.md#feature-boundaries).
- Vitest tests live in `tests/unit/`. Playwright specs and their visual baselines live in `tests/browser/`. Shared browser fixtures live in `tests/helpers/`.
- GitHub Actions and Pages are independent of the personal website. Pages builds `out/` from `main` for `/learning-platform/`. Canonicals, sitemap, and robots configuration are generated statically.

## Setup and checks

Use Node.js 22 and pnpm 10, matching branch CI. See [AGENTS.md](AGENTS.md) for engineering and release rules.

```bash
pnpm install --frozen-lockfile
STKWISE_INCLUDE_DRAFTS=1 pnpm run dev
pnpm run typecheck
pnpm run test
pnpm exec playwright install chromium firefox webkit
pnpm run test:smoke:chromium --grep-invert @publication
NEXT_PUBLIC_BASE_PATH=/learning-platform pnpm run build
```

Serve either static export under `/learning-platform/` and set `BASE_URL` to that URL. Use a separate checkout or output copy if you need both exports at once.

| Export | Build | Browser checks |
| --- | --- | --- |
| Approved-only | `NEXT_PUBLIC_BASE_PATH=/learning-platform pnpm run build` | `pnpm run test:smoke:release tests/browser/publication.spec.ts tests/browser/homepage-stack.spec.ts tests/browser/frontend-foundation.spec.ts` |
| Internal draft regression | `STKWISE_INCLUDE_DRAFTS=1 NEXT_PUBLIC_BASE_PATH=/learning-platform pnpm run build` | `pnpm run test:smoke:release --grep-invert @publication` |

Use the approved-only suite with the deployed URL to verify Pages. CI checks approved publication and draft regressions in Chromium. The approved homepage and reading checks also run in Firefox and WebKit. Pages verification exercises the approved export across browsers. Chromium visual baselines are platform-specific. Failures retain screenshots, video, and traces.

## Contributing learning material

Use a development branch and check [NOW.md](NOW.md) for active scope. Start substantive lesson/module work with the [content coordinator](.agents/skills/stackwise-content/SKILL.md); load only needed specialists. The steps below describe available surfaces, not mandatory deliverables for every lesson.

1. **Article** — Add `content/articles/<slug>.md` or `.mdx` with `title`, `description`, `pubDate`, and `tags`. Preserve existing numeric `internalName` values and public URLs. A new article may specify a unique kebab-case `id` or use the filename slug by default. Add `heroImage`, `sources`, and `assetProvenance` as applicable. Draft discovery supplies the authoring route and metadata automatically. After review, record explicit evidence and the manifest-computed revision digest in `content/publication.ts` to publish that exact revision. See the [publication policy](docs/learning/quality.md#public-publication-policy--approved-lessons-only).
2. **Question bank** — Export `ReviewQuestion[]` from `content/questions/<module-id>.ts` and link it to the lesson in one `content/modules.ts` entry. The generic Practice route supplies grading and progress.
3. **Visualizer** — Add a tested pure engine with its feature, a Playground route using the shared workspace, and the simulator URL to that same registry entry.
4. **Complete module** — Combine the three pieces, then verify related navigation, technical accuracy, accessibility, responsive behavior, and saved progress. The BST reference module needed one registry entry and one visualizer route. Use the current topic taxonomy; the [approved hierarchical curriculum direction](docs/learning/curriculum.md#approved-curriculum-direction-implementation-deferred) is a separate migration milestone.
