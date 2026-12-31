# Lesson component catalog

Use this index to match teaching objectives to existing components, not to enforce a component quota. Confirm the actual implementation and registration before authoring; this catalog is a discovery aid, not a separate schema. Update the relevant entry when a component is added, changed, or retired.

## Shared authoring components

| Component | When useful | Author-facing contract and registration |
| --- | --- | --- |
| Markdown prose, tables, lists, code | Definitions, rules, comparisons, algorithms | [MdxContent](../../features/learn/mdx-content.tsx); prefer this when interaction adds nothing. |
| `LessonWorkedExample` | A solved example with explicit inputs | `number` (string), `title`, children. [Shared insets](../../features/learn/lesson-insets.tsx); registered by MdxContent. |
| `LessonSolution` | Worked reasoning inside an example | Children; always visible, not an answer-reveal control. Registered by MdxContent. |
| `LessonActivity` | Independent application after guidance | Children, normally instructions and feedback-bearing questions under a separate activity heading. Registered by MdxContent. It does not grade or save progress. |
| `InlineQuestion` | Short prediction or misconception check with immediate feedback | `prompt`, `options` (static JSON string array of unique strings), `answer` (one option), `explanation`, optional `kind="Consider"` (default Question). [MDX adapter](../../features/learn/lesson-inline-question.tsx) wraps the [shared UI](../../features/assessment/inline-question.tsx); registered by MdxContent. JavaScript attribute expressions stay blocked. Local feedback, not a saved mastery result. |
| `LessonAnimation` | Trace a procedure step by step | [Shared playback](../../shared/ui/lesson-animation.tsx); use a registered domain adapter with deterministic frames, not arbitrary MDX callbacks. |
| `LessonFormula` | Display a supported registered formula and definitions | [Renderer](../../features/learn/lesson-formulas.tsx) from [formula records](../../content/formulas.ts), via domain adapter. Current rendering is fraction-oriented; general mathematical notation is not supported. |
| `InlineQuiz` / shared Practice assessment | Retrieval, varied question types, saved progress | [Inline quiz](../../features/assessment/inline-quiz.tsx), [assessment](../../features/assessment/assessment.tsx), [answer fields](../../features/assessment/practice-answer-fields.tsx). Routed automatically from lesson/module and question bank, not direct MDX tags. Use the [Practice skill](../../.agents/skills/stackwise-practice/SKILL.md). |

Example (supported MDX):

```mdx
<LessonWorkedExample number="1" title="Calculating a balance factor">

A node has subtree heights 2 and 1. Find its balance factor.

<LessonSolution>

2 − 1 = +1, so the node is balanced.

</LessonSolution>
</LessonWorkedExample>

<InlineQuestion kind="Consider" prompt="Does a balance factor of +1 require rotation?"
  options='["Yes", "No"]' answer="No"
  explanation="AVL nodes permit balance factors −1, 0 and +1." />
```

## Domain adapters

Route-specific names are registered in [Learn](../../app/learn/[id]/page.tsx) and where appropriate in [Practice reference](../../app/practice/[moduleId]/page.tsx). They are not generic components for unrelated domains.

| Domain | Available adapters | Example |
| --- | --- | --- |
| Caching | `CachingLessonIllustration`, `CachingLessonExample` (read-path, strategy-check, lru, policies, capacity, freshness, independent), `CachingEvictionSteps`, `CachingSimulatorPreview`, `CachingFormulas` (including review), `LruGetExercise` (fixed LRU get pseudocode activity) | [Caching lesson](../../content/articles/caching-in-system-design.md); [reference](caching-reference.md). Cache-specific exercises are not general answer fields. |
| BST | `BstOrderingTrace`, `BstSearchInsertTrace`, `BstDeletionTrace`, `BstTraversalTrace`, `BstNeighborDiagram`, `BstShapeTrace` | [BST lesson](../../content/articles/binary-search-trees.md); [trace implementation](../../features/simulations/binary-search-trees/lesson/bst-lesson-trace.tsx). |
| AVL | `AvlRotationExample`, `AvlRightRotationDiagram`, `AvlDoubleRotationDiagram`, `AvlDeletionTrace` | [AVL lesson](../../content/articles/avl-trees.md); [tree domain](../../features/simulations/binary-search-trees/lesson). |

Full configurable experiments belong in [Playground](../../features/simulations); link existing approved experiences, and embed a compact preview only when it has a distinct teaching purpose. A route-specific preview is not a reusable generic simulator.

## Experimental / unavailable

- Generic pseudocode construction is not yet an author-facing contract. The released Caching `<LruGetExercise />` is a domain-specific activity with a corresponding approved Practice question; reuse the existing implementation only for that fixture. Propose a shared contract when another lesson needs it.
- General math notation, generic tree construction exercise, and arbitrary inline graded answer fields are not established author-facing MDX contracts. Use supported components or report a concrete capability gap for separate engineering.

## Required suitability review

For each substantive lesson or revision, attach a compact decision record to the task card/handoff: objective → candidate component(s) → use / omit / gap → short reason. Consider examples, prediction/checks, independent application, formulas, diagrams/playback, exploration and retrieval where relevant. Confirm actual registration, not just a similar name; the reviewer checks the record against the rendered lesson and transfer objectives. Omit irrelevant components deliberately. Do not add a new component when Markdown or an existing adapter meets the purpose. No mandatory counts.
