---
name: stackwise-practice
description: Audit or author scoped assessment questions against an approved lesson and current shared grading schema; preserve saved progress.
---

# Stackwise practice

Follow [AGENTS](../../../AGENTS.md). **Inputs:** Authorized bank/lesson scope, learning objectives and prerequisites, exact source sections, verified examples, current question IDs and references.

**Current status:** Practice consolidation and bank/UI approval are future milestones. Use the current schema and shared assessment; the Caching bank is an audit target, not an approved generation exemplar. No new banks or publication without scoped approval.

1. Inspect lesson, `content/questions/types.ts`, nearest bank (`content/questions/caching.ts` for operational outcomes or `binary-search-trees.ts` for traces), [quality](../../../docs/learning/quality.md) and relevant tests. Map existing items to objectives; identify gaps, duplicates, incorrect keys or unsupported anchors before expanding.
2. Independently solve exact question wording, including the transfer task, using sources/hand traces or verified engine fixtures. Check assumptions, units, conventions and precision. Write original self-contained prompts with one defensible answer and explanations that address plausible misconceptions; verify every distractor. Do not invent facts or unsupported grading.
3. Select question difficulty and type based on evidence of learning, not quotas. **Pilot proposals:** map recall, application, reasoning and unfamiliar transfer; optional hints and richer answer types only where useful. Current shared bank supports selected option IDs, not generic typed/numeric/ordered answers. Lesson-local Caching activity is not shared grading. Defer new schemas, scoring, spaced review and mastery claims until approved.
4. Preserve existing stable question/option IDs, lesson references, module IDs and progress semantics. Append unique IDs for authorized additions; do not silently reuse a changed question's identity. Use `features/assessment/` shared assessment/session/progress and existing domain renderers if supported; do not fork assessment per subject.
5. Independently review all answers and explanations. Check `tests/unit/questions.test.ts`, `progress.test.ts`, `question-references.test.ts` and closest browser assessment/learning flow. Exercise correct/incorrect feedback, completion, refresh/resume for existing and newly added items, and reference navigation. If shared UI changes are separately authorized, verify all Learn/Playground/Practice consumers, mobile and keyboard.

**Deliver:** Audited item IDs/objective map, verified answers and distractors, draft corrections, schema/anchor/progress checks, results and unresolved decisions for Practice milestone. Escalate ambiguity, unsupported grading, or changes that invalidate saved answers.
