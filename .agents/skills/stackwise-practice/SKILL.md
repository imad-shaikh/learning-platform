---
name: stackwise-practice
description: Audit, author, and verify objective-aligned assessment banks and question families. Preserve shared grading, references, and progress.
---

# Stackwise Practice

Follow [AGENTS](../../../AGENTS.md), [NOW](../../../NOW.md), and the [learning quality gate](../../../docs/learning/quality.md). Start from authorized scope, lesson objectives and prerequisites, sources, existing IDs, and the current grading and reference contracts.

1. **Inspect.** Read the lesson, [question schema](../../../content/questions/types.ts), closest approved bank, relevant engine, and targeted tests. Audit the exact prompts, options, explanations, and anchors. Map recall, application, reasoning, and unfamiliar transfer to objectives.
2. **Research.** Read relevant textbook exercises, university problem sets, and authoritative supplements. Record sections, claims, exercise patterns, and reuse terms. Write original questions and explanations. Adapt a specific exercise only with compatible permission and required attribution.
3. **Design.** Scope one assessment per lesson by default: each lesson gets its own bank, qualifying blueprint, mastery evidence and completion, so a learner can finish one lesson without being assessed on another in the same module. Limited prerequisite-question overlap across lessons is acceptable where educationally justified. Pass each assessment its own `assessmentId` (the lesson id) so its progress, draft and pass flag are stored separately; keep the shared engine, session and references. Define observable evidence for each objective, a representative qualifying blueprint, and meaningful families. A family measures the same skill with changed inputs, conditions, or context that require fresh reasoning. Choose quantities for coverage and replayability. Use selected options, numerical fields, or constrained ordering only when supported and justified.
4. **Author.** State units, conventions, ties, precision, and assumptions. Use self-contained inputs, plausible distractors, and explanations that show the reasoning. Use verified engines for bounded cases where they fit. Freeze checked items and stable IDs before publication.
5. **Verify.** Independently solve every final item. Check distractors, accepted alternatives, boundaries, explanation, anchors, and meaningful variation. Obtain separate correctness review. Cross-check deterministic traces with an independent derivation or fixture and with the relevant production engine.
6. **Integrate.** Preserve module, question, and option identity, answer meaning, and saved evidence. Append stable variant IDs. Reuse [shared assessment](../../../features/assessment/). Keep qualifying completion, unique-question coverage, and family-level mastery estimate distinct. Keep untested and incorrect distinct. Test selection, timed submission and cancellation, resume, old progress, keyboard, mobile, and shared surfaces.
7. **Deliver.** Record the objective and family map, qualifying blueprint, sources and terms, exact reviewed revision, verification, and blockers. Keep unapproved items outside public exports. Escalate unsupported grading, ambiguity, incompatible reuse terms, or a migration that invalidates saved progress.

Use [Caching Practice](../../../docs/learning/caching-practice.md) as the approved reference for family design, keyed grading, responsive assessment controls, and compact feedback. Its ten-item blueprint and eight-correct threshold apply to Caching. Choose each new module’s requirements from its own objectives. Keep passing requirements visible and let the navigator carry question position and result state.

For Caching, [publication approval](../../../content/publication.ts) covers the exact bank and blueprint. Verify the approved-only export, shared Learn and Playground links, and preserved progress before promoting a revised bank.
