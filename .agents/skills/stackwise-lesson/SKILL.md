---
name: stackwise-lesson
description: Research, design, write, or revise a Stackwise Learn lesson in Markdown or MDX. Use for technical explanations, worked examples, diagrams, source attribution, and article metadata.
---

# Stackwise lesson

Follow [AGENTS.md](../../../AGENTS.md) and the [article contribution workflow](../../../README.md#contributing-learning-material). A lesson can stand on its own.

## Instructional contract

- Never publish an unapproved lesson or substantive unreviewed revision. Use the approved-only publication registry and test public export exclusion; preserve draft files and IDs. Follow [the quality gate](../../../docs/content-quality.md). Audit existing material first; weak legacy prose may be rewritten from scratch. Read only the requested task, schema and nearest relevant exemplar; avoid loading the entire roadmap.
- Apply [backward design](../../../docs/content-quality.md#instructional-design-pilot): outcome and independently solved transfer task first, then intuition, rule, worked example, guided prediction with fading support, and retrieval/feedback. Keep the form flexible across subjects. Use concise curriculum titles; no visible dates, filler or fixed word quotas.
- Routine writing can use a lower-cost model at Low/Medium effort with a compact task card; escalate uncertain claims. Independently verify code/traces and sources before publication. Never invent citations or examples.

## Research the lesson

- Read only the closest explicitly approved reference lesson before drafting. Planned exemplar set: caching (systems), BST foundations (algorithms), linear transformations (math); consult [reference status and authoring contract](../../../docs/instructional-primitives-review.md). Until reviewed and approved, legacy BST/AVL examples are implementation references, not instructional gold standards. Do not invent or mark a draft approved.
- Identify the audience, prerequisites, and likely misconceptions. Choose a few observable objectives, such as tracing an operation, predicting a result, or explaining a tradeoff.
- Prefer standards, official engineering docs, peer-reviewed work, textbooks, and university materials. Check the source itself. Verify edge cases, complexity assumptions, and terminology against the relevant implementation when the lesson describes Stackwise behavior.
- Use [Open Data Structures](https://opendatastructures.org/) for worked algorithms and analysis, [OpenDSA's AVL lesson](https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html) for before-and-after explanations, and [Scibly's learning-objectives guidance](https://github.com/twe-nextgen/skills/blob/main/skills/learning-objectives/SKILL.md) for observable objectives.

## Write and illustrate

- Start with a concrete problem, introduce the governing rule, and walk through a small example. Show when a tradeoff changes or the model stops applying.
- Keep snippets and sample inputs small enough to reproduce. Run code or trace it by hand. Label simplifications in an educational model and distinguish their costs from those of the underlying algorithm.
- Compose verified components for lesson interactions and checks. Prefer original purposeful scenes or diagrams. Reuse LessonAnimation and verified engine frames for meaningful transitions; learner-controlled playback, reduced motion and static explanation are required. Reuse a connected scenario across related systems lessons when useful. No mandatory animation/narration. Check mobile legibility.
- Cite claims near the discussion or in the references disclosure. Before adapting any figure or text, check its source-specific license. Preserve required credit, license notices, and a description of changes in the appropriate metadata or asset. Link to the source if reuse rights are unclear.

## Integrate and verify

- Check `content/manifest.ts` for accepted frontmatter. Use stable IDs, accurate publication dates and tags, and `heroImage`, `sources`, or `assetProvenance` where applicable. Preserve existing IDs and legacy URLs when revising a lesson.
- Rely on discovery through `lib/content.ts`. Check topic assignment, article identity, and related links. Link to a visualizer or question bank only when it exists and serves this lesson.
- Use `tests/content.test.ts` as the content-integrity reference. Verify the emitted route, canonical and sitemap entries, asset paths, and rendered Markdown on the static export. Inspect diagrams and code at desktop and mobile sizes in both themes.

- For each candidate, briefly report breaking-risk likelihood, impact and confidence (low/medium/high), concrete failure mode, affected scope, mitigation and targeted evidence. Do not fabricate percentages. Reuse verified components and validate their supported inputs; if adding engine/interactive behavior, use the [engine skill](../stackwise-engine/SKILL.md) for workload limits and boundary tests. Escalate unresolved risk rather than changing shared code to make a draft pass.

Report changed paths, technical sources, any adaptations, and the examples or renders you verified.
