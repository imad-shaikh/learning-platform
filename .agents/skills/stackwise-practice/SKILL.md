---
name: stackwise-practice
description: Create, extend, or verify a Stackwise Practice question bank. Use for question difficulty, distractors, answer explanations and verification, grading, and saved progress compatibility.
---

# Stackwise practice

Follow [AGENTS.md](../../../AGENTS.md) and the [question-bank contribution workflow](../../../README.md#contributing-learning-material).

## Quality gate and compact scope

- Follow [the quality gate](../../../docs/learning/quality.md). Audit existing keys, distractors, explanations and references before expansion. Read only the related lesson, schema, nearest bank and targeted tests.
- Use the task card's objectives, conventions and verified example. Independently derive every answer; check ambiguity, actual reference anchors, and whether a learner can reason from the lesson. A lower-cost author may draft routine items; require separate verification and escalate uncertainty. No quantity quota.

## Current review gate

Practice consolidation is next, not a finalized visual reference. Audit Caching against the [released module](../../../docs/learning/caching-reference.md) and actual shared assessment/schema before proposing changes. Independently solve exact final wording; check every answer/distractor, assumptions, units, precision, aliases, hints and feedback. Distinguish recall, application, reasoning and transfer; map objective coverage rather than imposing a quota. Do not invent unsupported answer types or grading; propose separately and preserve existing semantics. No new bank or publication until scoped review is approved.

## Start with the learning objective

- Read the related lesson and `content/questions/types.ts`. Inspect the closest bank, such as `content/questions/binary-search-trees.ts` for traces or `content/questions/caching.ts` for operational outcomes.
- Design evidence for the learning objective before drafting explanations. Start with a short interpretation or trace, then vary cases with predictions, misconceptions, or tradeoffs. Include an independent unfamiliar transfer task; distinguish recall and application from speed-oriented future trivia. Do not equate attempted questions with mastery. Use [Scibly's assessment-design guidance](https://github.com/twe-nextgen/skills/blob/main/skills/assessment-design/SKILL.md) to test application as well as recall.
- Make questions self-contained. State assumptions, provide one defensible answer, and make distractors reflect plausible mistakes. Explain why the answer follows and address the important misconception.
- Use the lesson's notation and units in worked traces. State conventions that could change the answer, such as the sign of a balance factor.
- Write original prompts and explanations. Verify every key using the lesson, a credible primary reference, or a reproducible engine case. Check attribution and any reuse terms before adapting external wording or assets.

## Keep the bank compatible

- Preserve existing question IDs, option IDs, and grading unless the authorized change requires a correction. Append new items with unique stable IDs. Use `lessonId` when a bank already links a companion lesson in `content/modules.ts`.
- Reuse `features/assessment/assessment.tsx`, `features/assessment/use-quiz-session.ts`, and the storage schema in `features/assessment/progress.ts`. Keep one bank and its existing module ID when extending material associated with that module.
- Verify that saved answers and challenge progress survive expansion. Learners who completed the earlier bank should resume at the first unanswered new question. Check unfinished and completed attempts rather than clearing storage to get a passing test.

## Verify the learner's path

- Review each answer and explanation against its inputs. Use `tests/unit/questions.test.ts` for grading checks and `tests/unit/progress.test.ts` for persisted state behavior.
- In the browser, check correct and incorrect feedback, completion, a refresh, and any link to the relevant lesson or experiment. The BST and AVL flows in `tests/browser/smoke.spec.ts` show how to seed prior progress.
- Verify responsive reading and keyboard focus when the quiz surface changes. Check the static export and every consumer of a changed shared assessment: Learn, Playground, and Practice.

Report the question IDs added or changed, how answers were checked, and what was verified for returning learners.
