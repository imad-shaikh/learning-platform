---
name: stackwise-lesson
description: Author or review a scoped Markdown/MDX lesson using verified sources, examples, formulas and registered instructional components.
---

# Stackwise lesson

Follow [AGENTS](../../../AGENTS.md). **Inputs:** Authorized task card, audience/prerequisites, objectives, source sections, verified examples, existing IDs/anchors. For a new/substantive cross-surface lesson, use [content](../stackwise-content/SKILL.md) to establish scope first.

1. Read [quality](../../../docs/learning/quality.md), relevant source sections and nearest approved lesson. Confirm scope and prerequisites. Independently derive the worked and transfer results against the sources; flag conflicts rather than copying an answer.
2. Draft the explanation using backward design and the [flexible sequence](../../../docs/learning/instructional-primitives.md#approved-instructional-sequence). Define notation, terms and assumptions before use; explain why the rule works, alternatives, complexity and limits where relevant. Use plain curriculum titles, original prose and functional diagrams, not hooks, filler or forced sections.
3. Inspect actual MDX mappings and existing platform/domain renderers. Use [Caching Learn V3](../../../docs/learning/caching-reference.md#learn-v3-authoring-conventions) for shared insets, examples, activity, formula review, readable typography and strategy presentation. `LessonWorkedExample`, `LessonSolution` and `LessonActivity` are shared lesson insets; route-specific Caching adapters are not globally registered. Reuse domain renderers when suitable; extract only when recurring curriculum needs justify it. Do not invent imports or props.
4. Put reusable formulas in `content/formulas.ts` with stable ID, source anchor, definitions, units and assumptions; reuse for lesson/review/reference. The current fraction-oriented MathML renderer is not general math notation. Escalate unsupported expressions; do not retrofit the renderer in a routine content task. Use [animation](../stackwise-animation/SKILL.md) for meaningful embedded interactions and [practice](../stackwise-practice/SKILL.md) for questions when necessary.
5. Preserve frontmatter, canonical URLs, IDs, anchors, dates and progress. Record actual source citations internally or in metadata; no learner-facing References/Attributions section, but place required license credit near assets. Link only available approved companions. Keep new/unapproved revisions unpublished.
6. Render and inspect examples, equations, controls, feedback, links, TOC and mobile/desktop both reading themes; verify keyboard and reduced motion where applicable. Run relevant content/publication tests and provide independent correctness evidence, not CI alone.

**Deliver:** Draft, source/asset provenance, verified examples, changed paths, screenshots/checks and blockers. Escalate missing schema/component support, technical uncertainty, or changed prerequisites; no shared infrastructure edits without approved engineering scope.
