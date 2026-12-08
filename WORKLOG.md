# WORKLOG.md

Prioritized future work for the learning-platform repository. Move active work to `NOW.md` and verified work to `COMPLETED.md`.

## Approved requirements

- Product loop: Learn → Experiment → Practice.
- Preserve article content, images, publication dates, stable IDs, and static GitHub Pages compatibility.
- Keep topic organization, search, reusable question banks, shareable simulation configurations, local progress, bookmarks, spaced repetition, downloadable study guides, engineering challenges, privacy-friendly analytics, and community contributions as future platform capabilities.
- Keep simulation and question logic independent from UI rendering; centralize brand configuration.

## Proposed next capabilities

- Expand content only after the stabilization release is reviewed and approved.
- Proposed next milestone, pending approval: build one complete binary search tree module with an article, deterministic visualizer, reusable question bank, and local progress. Use it to validate module reuse and a repeatable content-production workflow before broader expansion.
- After that module is verified, evaluate a project-specific Stackwise content-creation skill based on the proven workflow; prefer existing/native skills until the repeated workflow justifies a custom skill.
- Add Data Structures and Algorithms as major topic categories.
- Build the full pathfinding visualizer after the shared visual foundation is stable; keep the homepage BFS demo lightweight.
- Build interactive visualizers for arrays, linked lists, stacks, queues, heaps, binary search trees, graphs, hash maps, tries, sorting, union-find, recursion, backtracking, and dynamic programming.
- Prefer reusable, tested TypeScript algorithm and data-structure implementations independent of React rendering; eventually support custom inputs, step-by-step execution, animation controls, pseudocode/code highlighting, and complexity explanations.
- Evaluate an open-source editorial layout and reusable application components without installing a complete template.
- Add CI quality gates for preservation, accessibility, and performance without changing the static hosting model.
- Extend the initial metadata, stable-ID, image, and article-rendering preservation checks with content snapshots and future URL mappings.
- Evolve the load-balancing engine toward reusable simulation architecture while keeping logic independent of presentation.
- Expand the dedicated Playground with additional interactive engineering challenges.
- When multiple modules exist, make Playground and Practice browsable libraries while keeping each module connected through the shared registry.
- Add broader automated unit and browser coverage as modules grow.
- Complete trademark, domain, and social-handle checks before treating Stackwise as final branding.

## Nonblocking release improvements

- Review the measured Lighthouse unused-JavaScript opportunity (about 28–29 KiB) and reduce client-side code only if a focused change improves real pages.
- Revisit simulator nested-card and article line-length heuristics after the personal usability review; do not flatten meaningful topology controls by default.
- Populate explicit source references and provenance/license metadata for transferred article claims and visual assets; confirm licensing before public content expansion.
- Perform a sentence-level technical review of the existing educational articles and add citations where claims benefit from primary sources.
- Consider adding Lighthouse thresholds to CI after the baseline is reviewed, keeping the quality gate small and maintainable.
- Decide whether future descriptive public article URLs are worth introducing; if so, retain numeric redirects/canonicals and progress compatibility.
- Choose a stable cross-platform visual-baseline runner if local macOS and CI Linux rendering differences become noisy.
- Refresh the checked-in macOS/Linux Chromium baselines when Playwright or runner operating-system changes are intentionally adopted; inspect the actuals before updating them.
- After personal usability approval, promote this milestone to `main` and rerun the public smoke suite; the current live site intentionally predates the new accessibility fixes and baselines.

## Deferred ideas

- Remotion video generation and automated social-content repurposing.
- Branded social accounts without the personal name; any future social maintenance stays within approximately 20 minutes per day.
- Shared article/video visualizations, user accounts, cross-device progress, and AI tutoring.
- Paid services or a runtime backend.

## Reusable workflow goal

- Maintain reusable cross-project skills as an established goal; prefer existing skills before custom implementations.
- Use native Codex capabilities and one agent for routine work; delegate only when independent work or review adds meaningful value.
