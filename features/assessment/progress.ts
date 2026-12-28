import { isPracticeAnswer, type PracticeAnswer, type ReviewQuestion } from '@/content/questions/types'
import { readPracticeDraft, type PracticeDraft } from './practice-draft'

export interface QuestionResult {
  attempted: true
  correct: boolean
}

export interface CheckedAnswer {
  questionId: string
  answer: PracticeAnswer
  correct: boolean
  checkedAt: number
}

export interface ModuleProgress {
  questionResults: Record<string, QuestionResult>
  challengeComplete: boolean
  practicePassed?: true
  learnComplete?: true
  practiceDraft?: PracticeDraft
  practiceReviewDraft?: PracticeDraft
  answerHistory?: CheckedAnswer[]
}

export type LoadBalancingProgress = ModuleProgress

export const loadBalancingProgressKey = 'stackwise:load-balancing-progress'
const legacyLoadBalancingProgressKey = 'signal-forge:load-balancing-progress'
export const moduleProgressKey = (moduleId: string) => `stackwise:${moduleId}-progress`

export const emptyProgress = (): ModuleProgress => ({ questionResults: {}, challengeComplete: false })

const legacyKeysFor = (moduleId: string) => moduleId === 'load-balancing' ? [legacyLoadBalancingProgressKey] : []

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const parseProgress = (raw: string | null): ModuleProgress => {
  if (!raw) return emptyProgress()

  try {
    const parsed = JSON.parse(raw) as Partial<ModuleProgress> & { answeredQuestionIds?: unknown }
    const questionResults: Record<string, QuestionResult> = {}

    if (isRecord(parsed.questionResults)) {
      for (const [id, result] of Object.entries(parsed.questionResults)) {
        if (isRecord(result) && result.attempted === true && typeof result.correct === 'boolean') {
          questionResults[id] = { attempted: true, correct: result.correct }
        }
      }
    }

    // Migrate the original format. It recorded attempts but not correctness, so
    // preserve the attempt and use false until the learner reviews that answer.
    if (Object.keys(questionResults).length === 0 && Array.isArray(parsed.answeredQuestionIds)) {
      for (const id of parsed.answeredQuestionIds) {
        if (typeof id === 'string') questionResults[id] = { attempted: true, correct: false }
      }
    }

    const practiceDraft = readPracticeDraft(parsed.practiceDraft)
    const practiceReviewDraft = readPracticeDraft(parsed.practiceReviewDraft)
    const answerHistory = Array.isArray(parsed.answerHistory) ? parsed.answerHistory.filter((entry) =>
      isRecord(entry) && typeof entry.questionId === 'string' && isPracticeAnswer(entry.answer) &&
      typeof entry.correct === 'boolean' && Number.isFinite(entry.checkedAt)) : undefined
    return {
      ...(practiceDraft && practiceDraft.mode !== 'review' && { practiceDraft }),
      ...(practiceReviewDraft?.mode === 'review' && { practiceReviewDraft }),
      ...(answerHistory?.length && { answerHistory }),
      ...(parsed.practicePassed === true && { practicePassed: true }),
      ...(parsed.learnComplete === true && { learnComplete: true }),
      questionResults,
      challengeComplete: parsed.challengeComplete === true,
    }
  } catch {
    return emptyProgress()
  }
}

// AVL answers were saved in the shared tree module before AVL had its own assessment. Copy them on read and leave
// the source untouched. Only these choice questions carry over; pass and completion flags do not. Listed here so
// client bundles do not include unpublished question content (a unit test keeps the list in step with the banks).
export const carriedQuestionIds = [
  'avl-balance-factor-sign', 'avl-height-and-duplicates', 'avl-rr-insertion', 'avl-ll-insertion',
  'avl-double-rotation-cases', 'avl-rotation-preserves-order', 'avl-delete-heavy-child-zero',
  'avl-delete-multiple-ancestors', 'avl-vs-bst-complexity',
]
export const carriedOptionIds = ['A', 'B', 'C', 'D']

const withCarriedAnswers = (moduleId: string, own: ModuleProgress, storage: Pick<Storage, 'getItem'>): ModuleProgress => {
  if (moduleId !== 'avl-trees') return own
  const old = parseProgress(storage.getItem(moduleProgressKey('binary-search-trees')))
  const carried = Object.entries(old.questionResults).filter(([id]) => carriedQuestionIds.includes(id))
  const oldHistory = (old.answerHistory ?? []).filter(({ questionId, answer }) =>
    carriedQuestionIds.includes(questionId) && typeof answer === 'string' && carriedOptionIds.includes(answer))
  if (!carried.length && !oldHistory.length) return own
  const history = new Map([...oldHistory, ...(own.answerHistory ?? [])]
    .map((entry) => [`${entry.questionId}:${entry.checkedAt}`, entry]))
  return {
    ...own,
    questionResults: { ...Object.fromEntries(carried), ...own.questionResults },
    ...(history.size && { answerHistory: [...history.values()].sort((a, b) => a.checkedAt - b.checkedAt) }),
  }
}

export const loadModuleProgress = (moduleId: string, storage?: Pick<Storage, 'getItem'>): ModuleProgress => {
  if (!storage) return emptyProgress()
  const keys = [moduleProgressKey(moduleId), ...legacyKeysFor(moduleId)]
  const own = parseProgress(keys.reduce<string | null>((value, key) => value ?? storage.getItem(key), null))
  return withCarriedAnswers(moduleId, own, storage)
}

export const saveModuleProgress = (moduleId: string, progress: ModuleProgress, storage?: Pick<Storage, 'setItem'>) => {
  storage?.setItem(moduleProgressKey(moduleId), JSON.stringify(progress))
}

export const loadProgress = (storage?: Pick<Storage, 'getItem'>): LoadBalancingProgress => loadModuleProgress('load-balancing', storage)

export const saveProgress = (progress: LoadBalancingProgress, storage?: Pick<Storage, 'setItem'>) => saveModuleProgress('load-balancing', progress, storage)

export const recordQuestionResult = (
  progress: ModuleProgress, questionId: string, correct: boolean, answer?: PracticeAnswer, checkedAt = Date.now(),
): ModuleProgress => ({
  ...progress,
  ...(answer !== undefined && { answerHistory: [...(progress.answerHistory ?? []), { questionId, answer, correct, checkedAt }] }),
  questionResults: {
    ...progress.questionResults,
    [questionId]: { attempted: true, correct },
  },
})

export const isQuestionAttempted = (progress: ModuleProgress, questionId: string) => progress.questionResults[questionId]?.attempted === true

export const attemptedQuestionCount = (progress: ModuleProgress) => Object.values(progress.questionResults).filter((result) => result.attempted).length

export const correctQuestionCount = (progress: ModuleProgress) => Object.values(progress.questionResults).filter((result) => result.attempted && result.correct).length

export function questionProgress(progress: ModuleProgress | undefined, questions: readonly (string | Pick<ReviewQuestion, 'id'>)[]) {
  let attempted = 0
  let correct = 0
  for (const question of questions) {
    const id = typeof question === 'string' ? question : question.id
    const result = progress?.questionResults[id]
    if (!result?.attempted) continue
    attempted++
    if (result.correct) correct++
  }
  return { attempted, correct }
}

export const incorrectQuestionIds = (progress: ModuleProgress) => Object.entries(progress.questionResults)
  .filter(([, result]) => result.attempted && !result.correct)
  .map(([id]) => id)

export const allQuestionsAttempted = (progress: ModuleProgress, questions: Pick<ReviewQuestion, 'id'>[]) => questions.every((question) => isQuestionAttempted(progress, question.id))

export const moduleIsComplete = (progress: ModuleProgress, questionCount: number) =>
  progress.challengeComplete && attemptedQuestionCount(progress) >= questionCount
