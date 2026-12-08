# WORKLOG.md

Prioritized future work for the learning-platform repository. Move active work to `NOW.md` and verified work to `COMPLETED.md`.

## Approved requirements

- Product loop: Learn → Experiment → Practice.
- Preserve article content, images, publication dates, stable IDs, and static GitHub Pages compatibility.
- Keep simulation and question logic independent from UI rendering; centralize brand configuration.

## Proposed next capabilities

- After the completed homepage pathfinding milestone, consider the proposed binary search tree reference module with an article, deterministic visualizer, reusable question bank, and local progress. Use it to validate module reuse and a repeatable content-production workflow before broader expansion.
- After that module is verified, evaluate a project-specific Stackwise content-creation skill based on the proven workflow; prefer existing/native skills until the repeated workflow justifies a custom skill.
- Evaluate an open-source editorial layout and reusable application components without installing a complete template.
- Add CI quality gates for preservation, accessibility, and performance without changing the static hosting model.
- Extend the initial metadata, stable-ID, image, and article-rendering preservation checks with content snapshots and future URL mappings.
- Evolve the load-balancing engine toward reusable simulation architecture while keeping logic independent of presentation.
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
- After the release, use the personal usability review to prioritize the next nonblocking improvements before content expansion.

## Deferred ideas

These are proposed long-term ideas, not approved implementation requirements. Keep them deferred unless a later milestone explicitly approves them.

### Learning experience

- Designate learning tracks and structured paths with prerequisites, recommended ordering, progress tracking, bookmarks, and local progress; reuse articles, visualizers, and question banks across tracks.
- Adapt practice to incorrect answers and knowledge gaps, including spaced repetition and personalized review schedules.
- Preserve shareable simulation configurations, downloadable study guides, privacy-friendly analytics, and community contributions as future possibilities.

### Educational content

- Establish Data Structures and Algorithms as a major content area.
- Add Object-Oriented Programming covering encapsulation, abstraction, inheritance, polymorphism, composition, SOLID principles, and design patterns.
- Eventually provide structured tracks for DSA, OOP, system design, computer architecture, AI/ML, networking, cybersecurity, cloud computing, and software engineering.

### Interactive visualizers and challenges

- Build the full pathfinding visualizer and additional visualizers for arrays, linked lists, stacks, queues, heaps, trees, graphs, hash maps, tries, sorting, union-find, recursion, backtracking, and dynamic programming.
- For pathfinding, defer Dijkstra's, greedy best-first, and bidirectional BFS alongside BFS, DFS, and A*; also defer weighted terrain, configurable grid dimensions, draggable endpoints, speed controls with pause/resume/step, side-by-side comparison, code highlighting, complexity explanations, and interactive challenges.
- Support animated step-by-step execution, custom inputs, execution controls, code highlighting, pseudocode, and complexity explanations.
- Evaluate three interaction modes: Visualize, Experiment, and Challenge. Challenges may require manual operations such as sorting, heap construction, tree operations, linked-list manipulation, or graph traversal.
- Provide accessible keyboard and click alternatives to drag-and-drop interactions; validate actions, give educational feedback, and optionally track operation counts or efficiency.
- Keep deterministic algorithm and data-structure logic independent of UI rendering and reuse tested TypeScript implementations.

### AI-assisted learning

- Consider contextual practice assistance, Socratic hints, alternative explanations, mistake analysis, personalized follow-up questions, learning-gap recommendations, and AI-assisted free-response grading.
- Ground assistance in verified Stackwise content and require output evaluation, prompt-injection defenses, rate limiting, cost controls, and privacy safeguards.

### Accounts, notifications, and infrastructure

- Consider user accounts, authentication, authorization, secure sessions, account security, database-backed progress, cross-device synchronization, personalized histories, and preferences.
- Consider opt-in daily practice through email or SMS, including phone verification, consent, unsubscribe controls, privacy settings, abuse prevention, and scheduling.
- Evaluate backend architecture, hosting cost, and security requirements before introducing runtime infrastructure, paid services, or leaving free static hosting.

### Distribution and social content

- Remotion video generation, automated social-content repurposing, branded social accounts without the personal name, and shared article/video visualizations remain deferred. Any future social maintenance must stay within approximately 20 minutes per day.

### Product principles

- Preserve Learn → Experiment → Practice, prioritize active learning over passive consumption, and serve students, developers, and technical interview preparation.
- Keep free static hosting until a justified feature requires backend infrastructure, and keep educational content production separate from platform engineering workflows.

## Reusable workflow goal

- Maintain reusable cross-project skills as an established goal; prefer existing skills before custom implementations.
- Use native Codex capabilities and one agent for routine work; delegate only when independent work or review adds meaningful value.
