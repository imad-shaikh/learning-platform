import { gradePracticeAnswer, hasPracticeAnswer, type PracticeQuestion } from '@/content/questions/types'
import type { PracticeDraft, PracticeMode } from './practice-draft'
import { recordQuestionResult, type ModuleProgress } from './progress'

export type PracticeBlueprint = {
  families: readonly string[]
  passingScore: number
  standardSize: number
  timedSize: number
}

function groupByFamily(bank: readonly PracticeQuestion[]) {
  const groups = new Map<string, PracticeQuestion[]>()
  for (const question of bank) {
    const members = groups.get(question.family) ?? []
    members.push(question)
    groups.set(question.family, members)
  }
  return groups
}

export function practiceEvidence(bank: readonly PracticeQuestion[], progress: ModuleProgress) {
  const groups = groupByFamily(bank)
  const questionById = new Map(bank.map((question) => [question.id, question]))
  const latest = new Map<string, { questionId: string; correct: boolean; order: number }>()
  // Legacy questions have one item per family. Their result has no answer or timestamp.
  for (const question of bank) {
    const result = progress.questionResults[question.id]
    if (result?.attempted && !latest.has(question.family)) {
      latest.set(question.family, { questionId: question.id, correct: result.correct, order: -1 })
    }
  }
  for (const [order, result] of (progress.answerHistory ?? []).entries()) {
    const question = questionById.get(result.questionId)
    if (question) latest.set(question.family, { questionId: question.id, correct: result.correct, order })
  }
  const correct = [...latest.values()].filter((result) => result.correct).length
  return { latest, correct, families: groups.size, attempted: bank.filter(({ id }) => progress.questionResults[id]?.attempted).length }
}

export function selectPracticeQuestions(
  bank: readonly PracticeQuestion[], progress: ModuleProgress, blueprint: PracticeBlueprint, mode: PracticeMode,
): string[] {
  const groups = groupByFamily(bank)
  const { latest } = practiceEvidence(bank, progress)
  const historyOrder = new Map((progress.answerHistory ?? []).map(({ questionId }, index) => [questionId, index]))
  const compareAge = (a: PracticeQuestion, b: PracticeQuestion) => (historyOrder.get(a.id) ?? -1) - (historyOrder.get(b.id) ?? -1)
  const unseen = ({ id }: PracticeQuestion) => !progress.questionResults[id]?.attempted
  const pick = (family: string) => {
    const members = groups.get(family) ?? []
    return members.find(unseen) ?? [...members].sort(compareAge)[0]
  }
  if (mode === 'qualifying') return blueprint.families.flatMap((family) => {
    const question = pick(family)
    return question ? [question.id] : []
  })
  if (mode === 'review') return [...latest.values()].filter(({ correct }) => !correct).map(({ questionId }) => questionId)
  const priority = (family: string) => {
    const result = latest.get(family)
    return result === undefined ? 0 : result.correct ? 2 : 1
  }
  const choices = [...groups.keys()].map((family) => pick(family)).filter((question) => question !== undefined)
  const fresh = choices.filter(unseen)
  const pool = mode === 'standard' && fresh.length ? fresh : choices
  const size = mode === 'standard' ? blueprint.standardSize : blueprint.timedSize
  pool.sort((a, b) => Number(unseen(b)) - Number(unseen(a)) ||
    priority(a.family) - priority(b.family) ||
    (latest.get(a.family)?.order ?? -1) - (latest.get(b.family)?.order ?? -1))
  if (mode !== 'timed') return pool.slice(0, size).map(({ id }) => id)
  const mixed = (['choice', 'order', 'numeric'] as const).flatMap((kind) => {
    const item = pool.find((question) => question.kind === kind)
    return item ? [item] : []
  })
  return [...mixed, ...pool.filter((item) => !mixed.includes(item))].slice(0, size).map(({ id }) => id)
}

export function startPractice(id: string, mode: PracticeMode, queue: string[]): PracticeDraft {
  return { id, mode, queue, index: 0, answers: {}, checked: {}, finished: false }
}

export function finishPractice(
  draft: PracticeDraft, progress: ModuleProgress, bank: readonly PracticeQuestion[], blueprint: PracticeBlueprint,
) {
  const families = new Map(bank.map(({ id, family }) => [id, family]))
  const qualifies = draft.mode === 'qualifying' && draft.queue.length === blueprint.families.length &&
    draft.queue.every((id, index) => families.get(id) === blueprint.families[index] && Object.hasOwn(draft.checked, id))
  const score = draft.queue.filter((id) => draft.checked[id] === true).length
  return {
    draft: { ...draft, finished: true },
    progress: qualifies && score >= blueprint.passingScore ? { ...progress, practicePassed: true as const } : progress,
  }
}

export function checkPracticeAnswers(
  draft: PracticeDraft, progress: ModuleProgress, bank: readonly PracticeQuestion[], ids: string[],
) {
  const checked = { ...draft.checked }
  let nextProgress = progress
  if (!draft.finished) for (const id of ids) {
    const question = bank.find((item) => item.id === id)
    const answer = draft.answers[id]
    if (!question || !draft.queue.includes(id) || Object.hasOwn(checked, id) || !hasPracticeAnswer(question, answer)) continue
    checked[id] = gradePracticeAnswer(question, answer)
    nextProgress = recordQuestionResult(nextProgress, id, checked[id], answer)
  }
  return { draft: { ...draft, checked }, progress: nextProgress }
}

export function lessonIsFinished(progress: ModuleProgress, practiceRequired: boolean) {
  return progress.learnComplete === true && (!practiceRequired || progress.practicePassed === true)
}
