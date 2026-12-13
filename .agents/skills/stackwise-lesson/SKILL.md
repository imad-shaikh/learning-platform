---
name: stackwise-lesson
description: Research, write, or revise a Stackwise Learn article in Markdown or MDX. Use for technical explanations, worked examples, diagrams, source attribution, and article metadata.
---

# Stackwise lesson

Follow [AGENTS.md](../../../AGENTS.md) and the [article contribution workflow](../../../README.md#contributing-learning-material). A lesson can stand on its own.

## Instructional contract

- Follow [the quality gate](../../../docs/content-quality.md). Audit/revise existing material first. Read only the requested task, schema and nearest relevant exemplar; avoid loading the entire roadmap.
- Teach an observable skill, not a blog post. Use prerequisites, a clear rule/model, worked inputs/steps/expected results, limitations or common mistakes, and a meaningful check where appropriate. Keep the form flexible across math, algorithms and systems. Do not add visible dates, filler or fixed word quotas.
- Routine writing can use a lower-cost model at Low/Medium effort with a compact task card; escalate uncertain claims. Independently verify code/traces and sources before publication. Never invent citations or examples.

## Research the lesson

- Read the closest existing lesson before drafting. `content/articles/binary-search-trees.md` introduces the invariant. `content/articles/avl-trees.md` builds on it with reproducible rotation examples and original diagrams.
- Identify the audience, prerequisites, and likely misconceptions. Choose a few observable objectives, such as tracing an operation, predicting a result, or explaining a tradeoff.
- Prefer standards, official engineering docs, peer-reviewed work, textbooks, and university materials. Check the source itself. Verify edge cases, complexity assumptions, and terminology against the relevant implementation when the lesson describes Stackwise behavior.
- Use [Open Data Structures](https://opendatastructures.org/) for worked algorithms and analysis, [OpenDSA's AVL lesson](https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html) for before-and-after explanations, and [Scibly's learning-objectives guidance](https://github.com/twe-nextgen/skills/blob/main/skills/learning-objectives/SKILL.md) for observable objectives.

## Write and illustrate

- Start with a concrete problem, introduce the governing rule, and walk through a small example. Show when a tradeoff changes or the model stops applying.
- Keep snippets and sample inputs small enough to reproduce. Run code or trace it by hand. Label simplifications in an educational model and distinguish their costs from those of the underlying algorithm.
- Prefer original diagrams that show a relationship, transition, or invariant. Give instructional images useful alternative text and inspect legibility at narrow widths.
- Cite claims near the discussion or in a short source list. Before adapting any figure or text, check its source-specific license. Preserve required credit, license notices, and a description of changes in the appropriate metadata or asset. Link to the source if reuse rights are unclear.

## Integrate and verify

- Check `content/manifest.ts` for accepted frontmatter. Use stable IDs, accurate publication dates and tags, and `heroImage`, `sources`, or `assetProvenance` where applicable. Preserve existing IDs and legacy URLs when revising a lesson.
- Rely on discovery through `lib/content.ts`. Check topic assignment, article identity, and related links. Link to a visualizer or question bank only when it exists and serves this lesson.
- Use `tests/content.test.ts` as the content-integrity reference. Verify the emitted route, canonical and sitemap entries, asset paths, and rendered Markdown on the static export. Inspect diagrams and code at desktop and mobile sizes in both themes.

Report changed paths, technical sources, any adaptations, and the examples or renders you verified.
