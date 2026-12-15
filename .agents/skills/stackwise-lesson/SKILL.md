---
name: stackwise-lesson
description: Research, write, revise or verify a stkwise lesson in Markdown/MDX; use for educational explanations, formulas, diagrams, examples and metadata.
---

# Stackwise lesson

Read [AGENTS](../../../AGENTS.md), the [quality gate](../../../docs/learning/quality.md), task card and nearest approved example. [Caching Learn V3](../../../docs/learning/caching-reference.md) is the released reference; BST and linear transformations are proposed, not approved. Do not load the entire curriculum. Keep unapproved revisions unpublished; preserve IDs and progress.

## Plan and verify content

- Use textbook-led scope and backward design: prerequisites, a few observable outcomes, independently solved transfer task, then explanation and guided practice. Use the flexible sequence in the quality guide; not every topic requires an animation or the same sections.
- Use plain curriculum titles and natural descriptions, not blog hooks, visible dates, forced objectives, filler or word quotas. Define every term, abbreviation and assumption before use. Explain why a concept matters, how it works, meaningful alternatives, complexity/limits and tradeoffs as appropriate.
- Prefer authoritative textbooks, university materials, standards and official docs. Read the source; independently trace examples, code and equations. Keep original prose and functional diagrams. Record citations in metadata or internal notes; **no learner-facing References/Attributions section**, including collapsed disclosures. Honor licenses and place required visible credits near the relevant asset.
- Retain stable lesson IDs, route/anchors, source dates, tags, assets and progress. Check the manifest/frontmatter; link only available, approved companion experiences. Routine lower-cost authors use registered components and approved content files, not shared infrastructure; escalate missing capability or technical uncertainty.

## Presentation and interaction

- Match Caching V3: serif reading text, sans-serif UI, existing palette/tokens, clear heading hierarchy and bounded reading measure. Do not change global shell/fonts. Prefer content over decorative cards; keep mobile and both themes legible. Use tables with aligned headers/columns and subtle separators.
- Use unboxed typeset display equations and significant worked substitutions (current renderer supports native MathML). Put definitions, units and domains adjacent; explain assumptions in prose. Distinguish ratios from percentages. Reuse the stable-ID formula records for lesson equations, end Formula Review and topic Formula Reference; no manual duplicate sheets. Topic index groups approved formulas by lesson and links to original anchors; preserve return navigation and revision checks.
- Use neutral numbered examples within concepts: `<LessonWorkedExample number="1" title="…">` and `<LessonSolution>`. Descriptive subordinate titles, excluded from TOC; one separator if useful, no redundant metric boxes. Use restrained yellow Consider or Question label only when helpful, never mandatory. Reserve red/green plus text for answer outcomes.
- Prefer purposeful visual encoding to decorative illustrations. Label actors, ownership, direction, conditions and meaningful state. Reuse LessonAnimation and verified engine frames; stable nodes, clear paced stages, pause/step/reset and reduced-motion/static equivalent. For taught strategies/policies, provide selectable accurate fixed starting traces when useful and keep broader adjustable experiments in Playground. Distinguish simulation time from playback and conceptual from implemented behavior; no duplicate full simulator or fabricated modes.
- Use shared InlineQuestion for short predictions/checks; commit answer before revealing guided reasoning. Use LessonActivity for substantial independent tasks. Align labels, inputs and feedback in two columns when appropriate, one on narrow screens. Preserve grading, retry, keyboard focus and progress. Avoid standalone recall sections and nested decorative boxes.
- Place a prominent clickable preview of the actual simulator after relevant concepts, not buried against an exercise. Match terms, engine semantics and visuals. Keep Learn TOC hierarchy and anchors consistent; examples don't belong in TOC. Large screens use three columns, 701–1100px retain topic rail and collapsed Contents overlay, mobile uses collapsed navigation; muted right-aligned borderless Contents trigger.

## Review and release

- Check the rendered lesson as a first-time learner at matching viewport/theme against the accepted reference. Verify typography, equations/substitutions, definitions, examples, diagrams, all strategy modes, pseudocode disclosure where needed, activities, formula round trips, links, responsive controls and reduced motion. Inspect actual screenshots; passing CI alone is not visual or educational approval.
- Use content integrity tests, approved-only export and relevant publication/browser tests. Preserve exact revision approval, metadata, canonical and sitemap, draft exclusion, and saved progress. Report changed paths, verified examples/sources, tests/screenshots, limitations and qualitative breaking risk (likelihood, impact, confidence, mitigation). Do not invent statistics.
