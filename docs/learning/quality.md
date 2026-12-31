# Content quality and authoring workflow

**Current policy:** Publish only reviewed content. Use Caching as the approved Learn, Experiment, and Practice reference. Cross-subject validation remains future work. See [NOW](../../NOW.md) and [WORKLOG](../../WORKLOG.md).

## Public publication policy — approved lessons only

User decision: the real website should contain only lessons explicitly approved by the user. Caching (lesson 019), Binary Search Trees and AVL Trees are explicitly approved for release under the approved-only registry. Other legacy lessons remain unapproved under this policy, regardless of earlier technical or visual approvals. Keep their source, engines, banks, IDs and history for review. Do not infer approval from a passing test, an approved layout, or a previous deployment.

Maintain the fail-closed publication registry with explicit approved lesson identity and content revision/evidence. Separate approval to implement a prototype from approval of material that materially differs from it. The Caching Practice approval also binds the exact question bank and qualifying blueprint in the same registry. The production build must derive public catalog, search, topic counts/order, breadcrumbs, recommendations, sitemap and lesson exports from the approved set. Do not emit unapproved prose in public pages, static data or client payloads, including contextual reference excerpts. Prefer a neutral unavailable page or a deliberate redirect for legacy URLs rather than rendering old lessons; preserve stable IDs and saved progress without clearing storage. No deletion or history rewrite. The public GitHub repository is not private; this is a website publication gate, not a confidentiality mechanism.

**Get the revision after review.** Use `getArticleSource(lessonId)?.revision` from [the manifest](../../content/manifest.ts). The manifest hashes the raw source and, when present, the serialized lesson formula records. A file-only SHA-256 omits those records. For a local lookup, create a temporary `tests/unit/print-revision.test.ts`:

```ts
import { it } from 'vitest'
import { getArticleSource } from '@/content/manifest'

it('prints the reviewed lesson revision', () => {
  const source = getArticleSource('019') // Replace with the reviewed lesson ID.
  if (!source) throw new Error('Unknown lesson ID')
  console.log(source.revision)
})
```

Run `pnpm exec vitest run tests/unit/print-revision.test.ts` and remove the temporary test. Record the exact digest and approval evidence in [the registry](../../content/publication.ts). Run `pnpm exec vitest run tests/unit/publication.test.ts` and verify the approved export.

Keep unfinished linked learning modules out of public discovery until their instructional material is approved. Existing standalone simulations may be retained only where they do not expose unapproved lesson content or dead links; keep their code and independent tests regardless. Reconcile the public export, homepage, Playground and Practice links, empty topic states and cross-surface progress. Local development/test fixtures may expose drafts separately; do not publish draft routes or payloads. Test that a newly added unapproved lesson is absent by default, that old direct links cannot reveal its text, and that approval does not break route or progress compatibility. Do not use a client-only visibility filter.

### Publication and payload checkpoint

Compare production `5d71a2e` with candidate code `8368647`. Totals are KiB of transferred response bodies through five seconds after load. Chromium 140 used a fresh cache-disabled desktop context per route (1440×900). The local static server applied gzip level 6 to HTML, JS, RSC, CSS and SVG. Totals include styles, images, fonts and background RSC. Initial RSC on direct navigation is embedded in HTML.

| Route | Production baseline | Candidate approved-only | Candidate draft | Draft with fixture |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 206.6 | 164.8 | 164.8 | 164.8 |
| Learn | 325.7 | 159.2 | 162.5 | 189.4 |
| Caching lesson | 1,437.4 | 176.8 | 177.4 | 177.4 |
| Playground | 275.4 | 151.0 | 151.9 | 151.9 |
| Practice | 290.8 | 158.6 | 159.3 | 186.9 |
| Caching simulator | 287.3 | 167.5 | 167.8 | 167.8 |
| Caching bank | 274.1 | 165.5 | 166.1 | 194.1 |

The fixture added 1,000 unrelated Computer Architecture lessons (500 Markdown, 500 MDX) and one 10,000-question bank. The draft export rendered all fixture lessons. The approved-only export built from the same fixture source emitted zero fixture markers across HTML, RSC, generated JS and sitemap. The homepage and caching lesson had identical decoded cold-load bytes between the two draft builds. The baseline caching lesson prefetched an unrelated 1,137,504-byte database illustration. No measured candidate route requested background RSC in this window.

Clean local build times with Node 26.0.0 were 3.94 s for the production baseline, 3.94 s for the candidate draft, 4.88 s for the approved-only candidate with fixture source, and 10.26 s for the fixture draft. Repeat in isolated archives with `NEXT_PUBLIC_BASE_PATH=/learning-platform`. Use `STKWISE_INCLUDE_DRAFTS=1` for the paired draft runs. Capture Chrome resource timing for Document, Script, Stylesheet, Image and Font and classify any flight request with Next's prefetch headers separately. Keep fixture generation and serving local. The browser capture, fixture generator, and export audit are retained with the review artifacts.

Remaining scaling costs: Learn renders and serializes its search catalog. Practice discovery and its in-workspace navigator carry stable question IDs to count saved answers accurately. The deliberately giant bank's own document was about 458 KiB gzip before JS and styles. Defer pagination or on-demand metadata until a real catalog or bank approaches these costs.

## Gates before expansion

The [roadmap](../../WORKLOG.md) owns milestone ordering. For each scoped reference or content change:

1. Inventory affected lesson, bank, figures, examples and engine; record expected result, observed result and pass/needs-correction/blocked status. Technical approval is not instructional approval.
2. Apply relevant skills; verify technical claims, examples, every answer, source/license, anchor and engine invariant. Use targeted checks and rendered review; CI alone is not educational validation.
3. Obtain first-use learner feedback when feasible: discover, read, predict, experiment, answer, navigate back and resume without coaching. Record confusion and blocking issues; one friend is qualitative evidence, not broad efficacy. Use a reachable approved preview and consent for recording.
4. Pilot compact authoring on approved drafts. Track model/effort, context, actual usage if available, corrections and review rounds. Require independent correctness review. No bulk generation or automatic publication.

## Lesson contract

Teach an observable skill, not a news item or personal blog narrative. Start with the problem and prerequisites; define the rule/invariant or model; use a worked example with inputs, steps and expected output; explain why it works, limits, complexity/tradeoffs and likely misconceptions where relevant. End with a short retrieval/application check or existing practice link when available. Use original functional diagrams when they help. Not every lesson needs code, a simulator or the same headings. Math uses notation and worked reasoning; systems state assumptions and tradeoffs. Avoid filler, arbitrary word counts and dates in visible presentation. Keep source publication metadata, stable IDs, canonical URLs and existing assets/progress. Verify code or traces, citations and licenses. Do not invent or duplicate questions or examples simply to fill a template.

## Presentation standards

These apply to every lesson, animation and module. They are authoring rules, not optional polish. Enforce them through shared platform components wherever practical, rather than per-lesson styling.

- **Concise instructional writing (standing preference).** Write with the clarity and density of good lecture notes: every paragraph teaches something necessary. Define a concept directly, then give its rule, example and complexity. Cut introductory filler, repeated explanations and transition sentences; keep each topic in its own section instead of previewing it earlier. Use a compact table or list when it carries the same information as prose, and move a long step-by-step procedure into an animation's captions rather than narrating it in the body. Examples:
  - *Filler opening* → "The structure is simple enough to draw, but its performance depends on its shape. A balanced tree keeps even its longest search path short." **Direct** → "A binary search tree keeps, for every node, smaller keys in its left subtree and larger keys in its right."
  - *Narrated procedure* → "First locate the key and confirm it exists. For a present node with a left subtree, its predecessor is the maximum of that subtree (follow right links)…" **Direct** → "Predecessor/successor has two cases: the relevant subtree's extreme, or the nearest ancestor on the search path." (show the two cases in a diagram.)
  - *Misplaced complexity* → opening a lesson with the balanced-vs-skewed O(log n)/O(n) tradeoff that has its own Time Complexity section. **Direct** → state the invariant first; defer cost to that section.
- **Natural technical prose and conventional headings.** Write plainly for a serious learner. Use conventional academic section names ("Insertion and Search", "Deletion", "Tree Traversals", "Time Complexity"), not blog hooks. Avoid filler, rhetorical contrasts ("not X, but Y"), generic AI phrasing and decorative em dashes. Rename a heading only together with every question `sectionId` that references it, so anchors still resolve.
- **Functional, theme-consistent diagrams.** Prefer an existing domain renderer or inline SVG that uses theme tokens (`var(--foreground)`, `var(--surface)`, `var(--primary)`, `var(--assessment-incorrect)`), so the figure reads correctly in both reading themes. Do not ship ASCII tree/graph diagrams or fixed-palette raster/SVG images as instructional content. Omit a standalone decorative hero image by default; include one only when it directly teaches, and delete an unused hero asset. Keep instructional diagrams and animations that directly support learning.
- **Minimal decorative interface text.** No redundant labels, counters or eyebrows that repeat what the page already states (for example a per-lesson "Lesson NN / NN" indicator). Keep captions and control labels short and informative.
- **Selectable animations for related cases.** Present related algorithms, strategies or cases (traversal orders, deletion cases, tree shapes, eviction policies) as one selector with independent playback per variant that resets to its first frame on selection. Follow the Caching policy selector.
- **Coherent structural motion.** For connected visuals, move nodes and their edges together with one shared duration and easing; introduce and remove connections smoothly; minimize movement of unaffected elements; avoid sudden canvas resize, rescale or reposition during playback; disable motion under reduced-motion. Reuse existing rendering infrastructure; add no animation library.
- **Rendered inspection of intermediate and final states.** Passing correctness tests does not establish that an animation is smooth or complete. Inspect each variant's active, intermediate and final frames, plus backward stepping and reset, in narrow and wide layouts and both reading themes, confirming no node or edge is clipped.
- **Responsive, accessible presentation and explicit publication approval.** Verify keyboard, accessible names and reduced motion. Keep new or changed lessons unpublished until the user approves the exact revision, and confirm the public export still exposes only approved lessons; a local review preview may expose named candidates without surfacing every draft.

## Pre-delivery lesson check (mandatory)

Run this on the rendered lesson before every handoff. Fix each failure first, or report it as open.

| Area | Pass condition |
| --- | --- |
| Headings | Titles and section names are short academic terms. No hooks or subtitles. |
| Prose | Direct and plain. No filler, meta commentary or narrated instructions. |
| Density | Every paragraph teaches something. Comparisons use a table or list. |
| Visuals | Each figure teaches, follows both themes and uses an existing renderer. Playback only for procedures. |
| Examples | Values are introduced before use. Procedures are step-through traces with short observations. |
| Navigation | No paragraphs promoting Playground or Practice. Anchors and question `sectionId`s resolve. |
| Consistency | Titles, terms, units and section order match the sibling and approved lessons. |
| Component suitability | Review the [catalog](component-catalog.md#required-suitability-review) against the objectives and rendered lesson; record useful reuse, justified omissions and concrete gaps. |
| Correctness | Claims, values and complexity are checked against the engine or a cited source. |
| Responsiveness | At 320px and 390px: no page, code, table or figure overflow, and figure text stays readable. |

## Instructional design pilot

Use backward design: define an observable outcome, design an independent transfer task that demonstrates it, then plan the explanation and guided practice. Use the [approved flexible sequence](instructional-primitives.md#approved-instructional-sequence): motivation → intuition → explanation → prediction → worked example → experiment where useful → independent exercise → retrieval. Check prerequisites where necessary. Gradually remove guidance; do not reveal an answer before a learner has a reasonable chance to reason. Keep a reference excerpt readable without running a client animation. Distinguish attempted/correct progress from demonstrated mastery. Spaced review and interleaving are future features, not prerequisites to publish a pilot.

### References and design implications

- Learning science: [Dunlosky et al., 2013](https://doi.org/10.1177/1529100612453266) (practice testing and distributed practice); [Freeman et al., 2014](https://doi.org/10.1073/pnas.1319030111) (active learning in undergraduate STEM). These support design hypotheses, not evidence that stkwise already improves learning. Evaluate with learner performance, not time on page alone.
- [Brilliant](https://brilliant.org/), [OpenDSA](https://opendsa-server.cs.vt.edu/), [Runestone](https://runestone.academy/) and [SQLBolt](https://sqlbolt.com/): place useful interaction and application next to the relevant explanation. [3Blue1Brown](https://www.3blue1brown.com/): establish mathematical intuition before formalization. [Khan Academy](https://www.khanacademy.org/), [Math Academy](https://mathacademy.com/how-it-works): explicit prerequisites, skill progression and later review. [CS50](https://cs50.harvard.edu/x/): independent application beyond recognition.
- [AI Atlas](https://aiatlas.codefirsttech.ai/) and its [curriculum text](https://aiatlas.codefirsttech.ai/llms-full.txt): scene-based explanations, explicit objectives, difficulty and recurring system scenarios. Prior review covered published lesson pages/text, not a complete player evaluation. Adapt the principles with original content, not their assets, scripts, or narration.

### Scene-based teaching and connected examples

When motion clarifies a process, write a small sequence of purposeful scenes (initial state, action, state change, consequence). Ask for a prediction before revealing a key change, use concise captions, allow step/pause/replay/reset, offer a static text equivalent, and respect reduced motion. Reuse LessonAnimation and deterministic engine frames where suitable; keep full configurable experiments in Playground. Do not require a slide player, autoplay, animation, or narration for every lesson. Use static diagrams when clearer. No new framework or custom animation engine for the pilot.

Use an original recurring scenario in related systems lessons (e.g., a small online shop whose traffic grows); state assumptions, connect prior concepts, and distinguish simplified simulation from real implementation. Avoid forcing the same story on unrelated math/algorithm topics. Use short curriculum titles and observable objectives rather than blog hooks. Difficulty and prerequisite labels may be useful; estimate duration only with reasonable evidence. Follow the [lesson authoring convention](../../.agents/skills/stackwise-lesson/SKILL.md) for internal source records and visible credit required by asset licenses.

The [Caching reference](caching-reference.md) establishes Learn and Experiment. Practice review is next. BST and linear transformations are proposed cross-subject exemplars. Use unfamiliar transfer tasks, preserve IDs/anchors, and distinguish attempts from mastery.

## Existing example and simulation audit matrix

See the [linked learning experiences audit](content-audit.md) for the first-pass evidence.

| Experience | Minimum evidence |
| --- | --- |
| Caching | All 16 strategy/policy combinations, cold miss/hit, eviction and metrics, acknowledgment order, completed workload replay, cancellation/reset, 60-operation bound and modeled limitations; TTL/invalidation are conceptual. |
| Load balancing | Routing strategy and tie-break, fixed-clock deterministic replay, queue/capacity saturation, failure/recovery, throughput/latency and reset; compare UI counts and trace to engine. |
| BST | Empty, duplicate, missing key, deletion leaf/one-child/two-child/root, skew, traversals, predecessor/successor/min/max, size limit and challenge feedback. Check ordering after every completed operation. |
| AVL | LL/RR/LR/RL insertions, balanced-child deletion, cascading rebalances, cached heights and node identities, transient vs finished states, mode change, playback/cancellation; compare all completed trees against sorted unique keys and balance invariants. |
| Homepage demos | Pathfinding reachable/unreachable paths, endpoints, reset/new maze, deterministic fixture and reduced motion; tree demonstration, sample question feedback and navigation. |
| Questions and cross-surface | Independently derive every answer, check anchors and explanation, matching vs mismatching draft transfer, shared grading/progress, review and resume, storage errors and browser navigation. |
| All rendered surfaces | Real operation states, mobile and desktop, light/dark, keyboard and reduced motion, Chromium/Firefox/WebKit, no regressions to static base path. |

For each case, record actual input, expected output/invariant, observed result, test or screenshot reference and fix/retest if needed. Use existing tests before adding duplicative ones. Automated engine correctness and learner comprehension are separate gates.

## Low-context authoring

User direction (2026-12-13): after consolidation, prefer lower-cost student-accessible models for ordinary content and stronger models for complex interactions, independent verification, shared platform changes and multiplayer. Keep authoring provider-neutral. Content-only tasks may modify approved draft content, question data and associated original assets through existing schemas/registered components; they must not edit shared renderers, grading, persistence, routing, publication approvals, dependencies or CI to make a draft pass. Validate schema, unique IDs, references, examples, answer keys, licenses and public exclusion before review. If a draft needs a new component, stop and propose a separate engineering task. Trusted MDX is executable in the existing pipeline: prefer constrained declarative content/allowlisted components for routine authors and review generated MDX as code. Do not grant a lower-cost model automatic publish permission. Use the caching reference as the first measured pilot; track actual usage when available, cost/time per accepted lesson and correction/review rates. A subscription is not an API billing guarantee or runtime dependency. No bulk publishing and no paid API setup without approval.

- Start with the [content coordinator](../../.agents/skills/stackwise-content/SKILL.md) for substantive lesson/module work; for isolated tasks use the relevant specialist directly. Read NOW.md, the task, closest verified exemplar, schema and relevant tests. Load only specialists needed; avoid redundant research, unrelated curriculum or skills, and recursive delegation. Use deterministic tools for mechanical checks.
- Routine scoped drafting, diagram text and formatting: choose a lower-cost available model at Low effort; use Medium if needed for worked reasoning. Stronger model/High for nontrivial algorithms, new engine design, disputed technical claims, independent correctness audit and final release decisions. Model labels vary; use actual available options. No quality or test concessions. Escalate uncertainty instead of guessing. Avoid delegation overhead for one small task.
- Pass a compact task card: operation (audit/revise/add), intended subject/course/unit/lesson and current canonical IDs/paths, audience/prerequisites, objectives/depth, source sections/assumptions, worked and transfer fixtures with independently derived expected results, authorized files/scope, reusable references, component suitability decisions and targeted checks. Do not make authors rediscover settled decisions. Report only changed paths, verified claims/examples, tests and blockers.
- Author one lesson or bank at a time during the pilot. Reuse the manifest/registry, existing MDX renderer and shared quiz/progress. Use targeted checks on each edit, full release checks at integration. No new framework, paid service or new content pipeline without demonstrated need.
- A low-effort author is not the sole verifier. A separate reviewer checks technical correctness, instructional quality, example results, answer keys, attribution and actual rendered evidence; use independent derivation and source evidence rather than the author's generated answers. Escalate unresolved or high-risk topics. Only publish approved and verified material.

## Procedural skill evaluation pilot (planned)

Before relying on the procedures for broad authoring, compare current and revised skills on the same repository snapshot, task and available lower-cost model; preserve global rules, include a stronger-model comparison where useful. Use isolated drafts and existing checks; never publish evaluation artifacts or modify infrastructure to pass. Run repeats within budget; small samples indicate friction, not statistical proof.

| Case | Expected outcome |
| --- | --- |
| Caching trace A,B,A,C, exact LRU capacity 2 | Evict B, final [C,A], 25% hits, 61.25 ms at 5/80 ms; reuse actual adapter and verify rendered trace. |
| Conceptual lesson | Meet objectives and source/transfer checks without unnecessary engine or visualizer activation. |
| BST search | Reuse existing engine and proposed [curriculum fixture](curriculum.md#next-reference-experiences-proposed-not-approved); distinguish draft from approved content. |
| Unsupported matrix formula | Report current renderer limitation and escalate; no hypothetical formula API or infrastructure edits. |
| Caching assessment audit | Independently solve exact items and every distractor; distinguish current grading from future standards. Use the approved Caching bank as the reference. |
| Isolated typo | Use narrow edit path without loading every skill or changing unrelated files. |

Hard gates: correctness, source/license evidence, current schema/registration, stable IDs/progress, draft exclusion, relevant rendered behavior and tests. Record pass/needs-correction/blocked, skill activation, unnecessary reads/edits, model/effort, actual tokens/time where observable, corrections and human review effort. Compare total cost per accepted lesson, not first-draft token count. No fabricated results. Add a harness only when repeated manual evaluation demonstrates need.

Rationale and references: [Agent Skills specification](https://agentskills.io/specification), [Anthropic skill authoring](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), [SkillsBench](https://arxiv.org/abs/2602.12670). Use narrow activation, progressive disclosure, compact examples and strict outcome gates with flexible presentation; benchmark findings are not proof of stkwise savings.
