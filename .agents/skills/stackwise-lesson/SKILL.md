---
name: stackwise-lesson
description: Research, design, write, or revise a Stackwise Learn lesson in Markdown or MDX. Use for technical explanations, worked examples, diagrams, source attribution, and article metadata.
---

# Stackwise lesson

Follow [AGENTS.md](../../../AGENTS.md) and the [article contribution workflow](../../../README.md#contributing-learning-material). A lesson can stand on its own.

## Instructional contract

- Never publish an unapproved lesson or substantive unreviewed revision. Use the approved-only publication registry and test public export exclusion; preserve draft files and IDs. Follow [the quality gate](../../../docs/content-quality.md). Audit existing material first; weak legacy prose may be rewritten from scratch. Read only the requested task, schema and nearest relevant exemplar; avoid loading the entire roadmap.
- Apply [backward design](../../../docs/content-quality.md#instructional-design-pilot): Define the outcome and solve the transfer task first, then follow the approved flexible sequence in the quality guide. Keep the form flexible across subjects. Use concise curriculum titles; no visible dates, filler or fixed word quotas.
- Routine writing can use a lower-cost model at Low/Medium effort with a compact task card; escalate uncertain claims. Independently verify code/traces and sources before publication. Never invent citations or examples.

## Research the lesson

- Read only the closest reviewed reference lesson. Caching, BST foundations and linear transformations are planned exemplars; use them as gold standards only after explicit approval. Legacy BST/AVL can be implementation references without implying instructional approval.
- Identify the audience, prerequisites, and likely misconceptions. Choose a few observable objectives, such as tracing an operation, predicting a result, or explaining a tradeoff.
- Prefer standards, official engineering docs, peer-reviewed work, textbooks, and university materials. Check the source itself. Verify edge cases, complexity assumptions, and terminology against the relevant implementation when the lesson describes Stackwise behavior.
- Use [Open Data Structures](https://opendatastructures.org/) for worked algorithms and analysis, [OpenDSA's AVL lesson](https://opendsa-server.cs.vt.edu/ODSA/Books/duke/cs201/spring-2025/MW/html/AVL.html) for before-and-after explanations, and [Scibly's learning-objectives guidance](https://github.com/twe-nextgen/skills/blob/main/skills/learning-objectives/SKILL.md) for observable objectives.

## Write and illustrate

- Use plain, descriptive curriculum titles and headings (e.g., Caching, Cache Eviction Policies), not blog hooks or awkward action labels. Define unfamiliar terms and the problem from first principles before rules, metrics or interactions. A beginner with stated prerequisites should understand the whole objective without outside reading. Explain major alternatives, when each makes sense, and relevant tradeoffs; do not merely list names. Include an independently checked small worked example and optional readable pseudocode disclosure for algorithms when useful. Depth follows objectives, not a word count. Avoid contrived standalone recall sections; reinforce retrieval naturally in questions and Practice.
- Keep snippets and sample inputs small enough to reproduce. Run code or trace it by hand. Label simplifications in an educational model and distinguish their costs from those of the underlying algorithm.
- Compose verified components for lesson interactions and checks. Prefer original purposeful scenes or diagrams. Reuse LessonAnimation and verified engine frames for meaningful transitions; learner-controlled playback, reduced motion and static explanation are required. Reuse a connected scenario across related systems lessons when useful. No mandatory animation/narration. Check mobile legibility.
- Use stable node positions and stage request/response motion through the component that owns each operation. Set pacing per example with `LessonAnimation`'s `stepDurationMs`. Keep the same path readable with motion disabled.
- Use the shared `InlineQuestion` (`components/inline-question.tsx`) for short predictions/checks, not separate per-example forms/styles or large outer boxes. All checked answers use consistent red/green outcome styling plus explicit text/markers (never color alone); preserve keyboard focus, retry, and existing grading/progress semantics. For graded Practice or typed activities, reveal outcomes on submission; for a guided prediction commit before revealing the explanation. Use `<LessonActivity>` around a heading beginning `Activity:` and substantial independent task, with a distinct but restrained visual treatment. Avoid nested decorative boxes. If the needed shared component does not exist, report the missing capability instead of inventing a local substitute.
- Place a clearly separated, lightweight clickable simulator preview immediately after the concepts it lets learners explore. Give it its own spacing, descriptive heading/action and meaningful visual; do not tuck it against another exercise or embed a duplicate full simulator. Ensure the simulator and article use the same supported engine rules, vocabulary, animation language and accurate state transitions. Explain limitations rather than implying unsupported modes. Keep table-of-contents hierarchy consistent with actual headings; align same-level items and wrapped lines, avoid arbitrary indenting and preserve accessible navigation.
- Cite claims near the discussion or in the references disclosure. Before adapting any figure or text, check its source-specific license. Preserve required credit, license notices, and a description of changes in the appropriate metadata or asset. Link to the source if reuse rights are unclear.

## Integrate and verify

- Check `content/manifest.ts` for accepted frontmatter. Use stable IDs, accurate publication dates and tags, and `heroImage`, `sources`, or `assetProvenance` where applicable. Preserve existing IDs and legacy URLs when revising a lesson.
- Rely on discovery through `lib/content.ts`. Check topic assignment, article identity, and related links. Link to a visualizer or question bank only when it exists and serves this lesson.
- Use `tests/content.test.ts` as the content-integrity reference. Verify the emitted route, canonical and sitemap entries, asset paths, and rendered Markdown on the static export. Inspect diagrams and code at desktop and mobile sizes in both themes.

- Report breaking-risk likelihood, impact and confidence (low/medium/high), concrete failure modes, mitigation and targeted evidence; do not invent statistical probabilities. If adding interactive logic, follow the [engine skill](../stackwise-engine/SKILL.md) for explicit workload bounds and boundary tests. Routine authors must not alter shared platform infrastructure to make a lesson pass.

Report changed paths, technical sources, any adaptations, risk and verified examples/renders.
