---
name: stackwise-content
description: Coordinate a complete Stackwise Learn → Experiment → Practice module. Use for shared learning objectives, cross-surface integration, and end-to-end verification of a learning module.
---

# Stackwise content

Follow [AGENTS.md](../../../AGENTS.md) and the [module contribution workflow](../../../README.md#contributing-learning-material). Use the corresponding specialist directly for an individual deliverable.

## Scope and quality gate

- Read [Content quality and authoring workflow](../../../docs/learning/quality.md) before authoring. Expansion is paused until the existing material audit, learner feedback and pilot are reviewed. The roadmap is not authorization to publish.
- Accept a compact task card (objective, prerequisites, stable IDs, example/expected result, sources, scope, tests). Load only the relevant specialist and nearest exemplar. Use a lower-cost available model at Low/Medium for routine scoped drafting; escalate uncertain reasoning and require independent correctness review. Do not delegate small tasks unnecessarily.
- Prefer one existing lesson revision for the first pilot. Only add a new lesson after approval; not every lesson needs a complete module.

## Coordinate the approved scope

Use [released Caching](../../../docs/learning/caching-reference.md) for Learn and Experiment. Practice remains under review. Validate reuse against BST and a mathematical example before expansion; do not claim the three-surface generation workflow is finalized.

- Establish shared, observable learning objectives and one or two reproducible examples. Agree on terminology and assumptions across the lesson, engine, and questions.
- Read the relevant specialist when its work begins. Use [stackwise-lesson](../stackwise-lesson/SKILL.md) for the article, [stackwise-engine](../stackwise-engine/SKILL.md) for the rules and frames, [stackwise-visualizer](../stackwise-visualizer/SKILL.md) for the interaction, and [stackwise-practice](../stackwise-practice/SKILL.md) for the bank and progress.
- The AVL lesson, shared BST/AVL Playground, and existing tree question bank show how a module can add a lesson without duplicating its simulator or saved progress.
- Align the inputs and expected results used by each surface. Hand off the example values, assumptions, and stable IDs so specialists can work independently where practical.
- Link an experiment or bank where it helps learners meet the objective and is within scope. A standalone article needs no module entry.

## Connect the surfaces

- Let `content/manifest.ts` discover the lesson. Extend the existing entry in `content/modules.ts` for an established module. Add a single entry for a genuinely new set of linked experiences.
- Keep established lesson paths, question IDs, and progress keys. Use the existing contextual navigators, Playground routes, and Practice infrastructure.
- Surface registry limitations if an independently useful piece cannot be linked through the existing model. Keep the links limited to available experiences.

## Verify the journey

- Check discovery, search and topic membership, metadata, saved progress, and direct URLs on the static export. Use `tests/unit/modules.test.ts` and the closest module journey in `tests/browser/smoke.spec.ts` as references.
- Exercise the connected lesson, experiment, and Practice flow in a real browser. Check the example agrees across all three and the learner can navigate back to the relevant experience.
- Combine the specialist findings for correctness, accessibility, responsive states, and progress compatibility. Run the release checks in AGENTS.md.

Report the delivered surfaces, how they connect, and what verification covered.
