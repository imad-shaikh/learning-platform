# Agent engineering rules

## Context and ownership

- Before substantial work, read [NOW.md](NOW.md). Load only relevant source, documentation, and skill references. Reuse what you already learned and avoid repeated repository-wide searches.
- Use [README.md](README.md) for setup and contribution instructions, [WORKLOG.md](WORKLOG.md) for future work, [COMPLETED.md](COMPLETED.md) for milestone evidence, and [docs/decisions.md](docs/decisions.md) for durable rationale. Update the owning file and remove displaced or stale text.
- Use one agent and native Codex capabilities by default. Delegate only when independent work or review adds meaningful value. Keep prompts, reports, and tool output concise.
- Prefer existing, reusable skills before authoring new ones. Use Frontend App Builder and project-scoped Impeccable for substantial UI work. Prefer native Build Web Apps and GitHub capabilities when useful. Avoid global installs, entire skill collections, and custom roles for routine work.

## Engineering boundaries

- Change Stackwise in `imad-shaikh/learning-platform`. Keep the independent Astro portfolio, private notes, credentials, and contact information outside scope.
- Implement approved scope and make routine choices independently. Treat brainstorming and proposed work as unapproved. Ask before major architecture changes, destructive actions, paid services, or consequential product changes.
- Preserve existing content, dates, assets, routes, stable IDs, saved progress, and the static `/learning-platform/` base path. Reuse the content manifest, module registry, shared quiz and progress model, and centralized brand configuration.
- Prioritize active learning. Keep simulation logic and question data independent of rendering, link only available experiences, and render only trusted repository-owned MDX.
- Keep UI restrained and content-first. Reuse existing components and design tokens. Keep homepage demos compact and place detailed controls in Playground. Use one shared visualizer navigator with configuration in the workspace.
- Verify educational accuracy and attribution. Use clear metadata, accessible interactions, responsive light/dark layouts, meaningful feedback, and working related links.

## Verification and Git

- Use targeted checks during development and comprehensive type, unit, static-export, browser, accessibility, and relevant visual checks before release. Use the commands in [README.md](README.md). Never trade correctness, security, accessibility, or test coverage for lower usage.
- For visualizer changes, inspect rendered operation states and measure canvas and control bounds at narrow and wide sizes. Diagnose failures from logs, traces, or screenshots. Reproduce CI-specific issues locally in a matching environment when practical. Inspect visual differences before updating only affected baselines.
- Review diffs for sensitive data and run `git diff --check` before committing. Create separate local commits for meaningful, independently verifiable changes. Batch related verified commits into pushes. Do not create artificial commits or duplicate CI runs just to increase activity.
- Keep unfinished work on development branches. Check the exact remote CI result before dependent work. Release verified stable milestones to `main` within approved scope, without bypassing checks or force-pushing. Verify Pages deployment and the public site, then record essential evidence in `COMPLETED.md`.

Selected community references are [systematic debugging](https://github.com/obra/superpowers/tree/main/skills/systematic-debugging), [verification](https://github.com/obra/superpowers/tree/main/skills/verification-before-completion), [TDD](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd), [prototyping](https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype), [retrospectives](https://github.com/mattpocock/skills/tree/main/skills/engineering/retro), and [frontend design fallback](https://github.com/anthropics/skills/tree/main/skills/frontend-design). Apply their principles as needed rather than imposing a multi-stage workflow.
