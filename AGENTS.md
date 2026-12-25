# Agent engineering rules

## Context and ownership

- Before substantial work, read [NOW.md](NOW.md). Load only relevant source, documentation, and skill references. Reuse what you already learned and avoid repeated repository-wide searches.
- Use [README.md](README.md) for setup and contribution instructions, [WORKLOG.md](WORKLOG.md) for future work, [COMPLETED.md](COMPLETED.md) for milestone evidence, and [docs/engineering/decisions.md](docs/engineering/decisions.md) for durable rationale. Use [docs/README.md](docs/README.md) as the folder map. Update the owning file and remove displaced/stale text; retain unique historical evidence in COMPLETED or Git history, not active instructions. At milestone handoff reconcile NOW, backlog, release evidence and affected skills against actual source/tests. Do not claim unverified checks.
- Prefer existing, reusable skills before authoring new ones. Use Frontend App Builder and project-scoped Impeccable for substantial UI work. Prefer native Build Web Apps and GitHub capabilities when useful. Avoid global installs, entire skill collections, and custom roles for routine work.

## Usage efficiency and scope

- Medium reasoning is the default for development and review. Recommend the least expensive capable model for routine content, mechanical edits, simple components, and straightforward fixes. Reserve High reasoning for genuinely difficult architecture, subtle correctness or concurrency problems, security-sensitive changes, or debugging that lower effort cannot resolve. Explain the concrete reason for escalation; return to Medium afterward.
- Do not independently expand approved scope. Record unrelated findings briefly in the owning backlog instead of implementing them. Avoid speculative abstractions, extra features, and unnecessary review cycles.
- Thread boundaries: continue the current thread for unfinished or tightly coupled work. Start fresh after a verified checkpoint when moving to an independent milestone or when context churn/repeated investigations materially waste usage. Preserve local changes, branch, commit, test results and next task in a concise NOW.md checkpoint; do not restart merely to reset usage (a new thread does not reset the allowance). Each suggested Codex prompt should specify model, reasoning effort and whether to continue or start a new thread.
- Reuse context and prior verified findings. Read only changed or task-relevant files; do not repeatedly scan unchanged code or reload the same docs. Keep prompts, outputs and documentation concise; update the canonical instruction rather than creating overlapping handoffs or records.
- Use deterministic tools for mechanical work. Prefer direct execution for small or tightly coupled tasks; delegate only when independent work materially improves quality or reduces total effort.
- Efficiency is a constraint alongside quality, not a reason to weaken correctness, accessibility, security, scalability, educational accuracy, or release standards. Record actual usage when available; do not invent savings.

## Task router — read only what the change needs

Start with the task and NOW.md for active scope. The table is a reading budget, not a requirement to load all rows. Open the corresponding skill and only the source/tests it points to; cross boundaries when evidence requires it. Historical logs and future plans are not routine context.

| Task | Read first (in addition to global rules) |
| --- | --- |
| Isolated lesson drafting or review | [Lesson skill](.agents/skills/stackwise-lesson/SKILL.md); [content quality gate](docs/learning/quality.md); closest verified lesson and manifest |
| Question bank or quiz content | [Practice skill](.agents/skills/stackwise-practice/SKILL.md); quality gate; related lesson, question schema and nearest bank |
| Algorithm or engine correctness | [Engine skill](.agents/skills/stackwise-engine/SKILL.md); specific engine and matching unit tests |
| Embedded instructional animation or diagram | [Animation skill](.agents/skills/stackwise-animation/SKILL.md); nearest trace, renderer and browser tests |
| Configurable Playground experiment | [Visualizer skill](.agents/skills/stackwise-visualizer/SKILL.md); relevant workspace, engine contract and browser tests |
| Substantive lesson or module authoring, multiple linked deliverables | [Content skill](.agents/skills/stackwise-content/SKILL.md); only needed specialists |
| Shared UI or navigation | Relevant components/styles, existing design decisions and matching visual/browser tests; approved prototype for substantial redesign |
| Setup, CI, deployment | [README](README.md), relevant workflow/config and exact candidate evidence |
| Architecture or future planning | [decisions](docs/engineering/decisions.md), relevant [backlog](WORKLOG.md); [games roadmap](docs/roadmap/games.md) only for future games/networking |

Record subsystem-specific invariants, non-obvious pitfalls and regression tests near their owning skill or code; extract a separate scoped document only when the existing one becomes unwieldy. Link rather than duplicate. Routine authoring uses the compact task card and low-context workflow in the quality gate; independent technical verification remains required. No game or backend implementation is authorized by the future roadmap.

## Delegation

- The primary agent owns planning, architecture, integration, correctness, and final verification. At the start of substantial work, assess whether independent work or review would help. Handle small or tightly coupled tasks directly.
- Subagents are optional, not the default. Use them for genuinely independent, bounded work with a clear benefit; avoid handoffs for routine tasks. Choose a cheaper capable model and Medium or lower effort for straightforward work, escalating only when justified by the task.
- Assign each subagent a bounded task, only relevant context, and clear file boundaries. Ask for concise findings with file references. Avoid nested delegation, overlapping edits, duplicated exploration, redundant reviews, and repeated checks on unchanged work. Keep prompts, reports, and tool output concise.

## Engineering boundaries

- Change Stackwise in `imad-shaikh/learning-platform`. Keep the independent Astro portfolio, private notes, credentials, and contact information outside scope.
- Implement approved scope and make routine choices independently. Treat brainstorming and proposals as unapproved. Request approval only for destructive operations, major architectural decisions, paid services, or substantial product scope changes.
- Preserve existing content, dates, assets, routes, stable IDs, saved progress, and the static `/learning-platform/` base path. Reuse the content manifest, module registry, shared quiz and progress model, and centralized brand configuration.
- Prioritize active learning. Keep simulation logic and question data independent of rendering, link only available experiences, and render only trusted repository-owned MDX.
- Keep UI restrained and content-first. Reuse existing components and design tokens. Keep homepage demos compact and place detailed controls in Playground. Use one shared visualizer navigator with configuration in the workspace.
- Keep learner-facing copy minimal. Give each visible label, instruction, or status a distinct purpose. Keep guidance where it supports a decision, and use accessible names for compact controls.
- For shared interface changes, identify and verify every consumer. Lesson authors compose verified components.
- Verify educational accuracy and attribution. Use clear metadata, accessible interactions, responsive light/dark layouts, meaningful feedback, and working related links.

## Verification and Git

- Run targeted local checks for affected behavior using [README.md](README.md) commands. Let CI handle routine comprehensive verification; do not duplicate successful full suites on unchanged code. Run additional local cross-browser, accessibility, visual, performance or security checks when the change's risk or CI coverage warrants them. Preserve all comprehensive release gates and verify their results for the exact candidate; never trade correctness, security, accessibility, scalability, or test coverage for lower usage.
- Investigate CI failures using logs, traces, or screenshots before retrying. Reproduce CI-specific issues locally in a matching environment when practical. For visualizer changes, inspect rendered operation states and measure canvas and control bounds at narrow and wide sizes. Inspect visual differences before updating only affected baselines.
- Review diffs for sensitive data and run `git diff --check` before committing. Prefer small, frequent, meaningful commits. Separate logical improvements, fixes, tests, and features where practical. Push verified development work regularly, grouping closely related commits when that avoids duplicate CI. Avoid artificial commits and milestone-sized pushes.
- Standing permission covers routine Git operations. Create branches, commit, push to development branches, open PRs, merge verified changes, and release stable milestones autonomously within approved scope.
- Keep unfinished work on development branches. Verify remote CI for the exact candidate before merging or starting dependent work. Never bypass failing checks or force-push `main`. Verify the Pages deployment and public site after release, then record essential evidence in `COMPLETED.md`.

Selected community references are [systematic debugging](https://github.com/obra/superpowers/tree/main/skills/systematic-debugging), [verification](https://github.com/obra/superpowers/tree/main/skills/verification-before-completion), [TDD](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd), [prototyping](https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype), [retrospectives](https://github.com/mattpocock/skills/tree/main/skills/engineering/retro), and [frontend design fallback](https://github.com/anthropics/skills/tree/main/skills/frontend-design). Apply their principles as needed rather than imposing a multi-stage workflow.
