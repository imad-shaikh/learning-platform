import { afterEach, describe, expect, it, vi } from 'vitest'
import { avlBlueprint } from '@/content/questions/avl-blueprint'
import { avlPracticeQuestions } from '@/content/questions/avl-practice'
import { bstBlueprint } from '@/content/questions/bst-blueprint'
import { bstPracticeQuestions } from '@/content/questions/bst-practice'
import { gradePracticeAnswer } from '@/content/questions/types'
import { checkPracticeAnswers, finishPractice, selectPracticeQuestions, startPractice } from '@/features/assessment/practice-session'
import { binarySearchTreeQuestions } from '@/content/questions/binary-search-trees'
import { learningModules, summarizeModule } from '@/content/modules'
import { carriedOptionIds, carriedQuestionIds, emptyProgress, loadModuleProgress, saveModuleProgress } from '@/features/assessment/progress'
import { createHash } from 'node:crypto'

const assessments = [
  { id: 'binary-search-trees', bank: bstPracticeQuestions, blueprint: bstBlueprint },
  { id: 'avl-trees', bank: avlPracticeQuestions, blueprint: avlBlueprint },
]

describe('tree lesson assessments', () => {
  it('keeps each bank to its own lesson', () => {
    for (const question of bstPracticeQuestions) {
      expect(question.id).toMatch(/^bst-/)
      expect(question.lessonId).toBeUndefined()
    }
    for (const question of avlPracticeQuestions) {
      expect(question.id).toMatch(/^avl-/)
      expect(question.lessonId).toBe('avl-trees')
    }
  })

  it.each(assessments)('$id selects standard, timed and qualifying sets from its own bank', ({ bank, blueprint }) => {
    const ids = new Set(bank.map(({ id }) => id))
    const families = new Map(bank.map(({ id, family }) => [id, family]))
    expect(new Set(families.values())).toEqual(new Set(blueprint.families))
    for (const [mode, size] of [
      ['qualifying', blueprint.families.length], ['standard', blueprint.standardSize], ['timed', blueprint.timedSize],
    ] as const) {
      const queue = selectPracticeQuestions(bank, emptyProgress(), blueprint, mode)
      expect(queue).toHaveLength(size)
      expect(queue.every((id) => ids.has(id))).toBe(true)
      expect(new Set(queue.map((id) => families.get(id))).size).toBe(size)
    }
  })

  it.each(assessments)('$id passes only through its own qualifying run', ({ id, bank, blueprint }) => {
    const values = new Map<string, string>()
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
    const run = (mode: 'qualifying' | 'standard' | 'timed') => {
      const draft = startPractice(mode, mode, selectPracticeQuestions(bank, emptyProgress(), blueprint, mode))
      for (const questionId of draft.queue) {
        const question = bank.find((item) => item.id === questionId)!
        draft.answers[questionId] = question.kind === 'choice' ? question.correctOptionId :
          question.kind === 'order' ? question.expected : question.fields.map(({ value }) => String(value))
        expect(gradePracticeAnswer(question, draft.answers[questionId])).toBe(true)
      }
      const checked = checkPracticeAnswers(draft, emptyProgress(), bank, draft.queue)
      return finishPractice(checked.draft, checked.progress, bank, blueprint).progress
    }
    expect(run('standard').practicePassed).toBeUndefined()
    expect(run('timed').practicePassed).toBeUndefined()

    saveModuleProgress(id, run('qualifying'), storage)
    expect([...values.keys()]).toEqual([`stackwise:${id}-progress`])
    for (const other of assessments.filter((item) => item.id !== id)) {
      expect(loadModuleProgress(other.id, storage)).toEqual(emptyProgress())
    }
  })

  it('carries old AVL answers across without moving BST results or pass flags', () => {
    const old = JSON.stringify({
      questionResults: { 'avl-rr-insertion': { attempted: true, correct: false }, 'bst-search-path': { attempted: true, correct: true } },
      answerHistory: [{ questionId: 'avl-rr-insertion', answer: 'A', correct: false, checkedAt: 1 }],
      practicePassed: true, learnComplete: true, challengeComplete: true,
    })
    const values = new Map([['stackwise:binary-search-trees-progress', old]])
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
    const carried = loadModuleProgress('avl-trees', storage)
    expect(carried).toEqual({
      questionResults: { 'avl-rr-insertion': { attempted: true, correct: false } },
      answerHistory: [{ questionId: 'avl-rr-insertion', answer: 'A', correct: false, checkedAt: 1 }],
      challengeComplete: false,
    })
    saveModuleProgress('avl-trees', { ...carried, questionResults: { 'avl-rr-insertion': { attempted: true, correct: true } } }, storage)
    const reloaded = loadModuleProgress('avl-trees', storage)
    expect(reloaded.questionResults['avl-rr-insertion']?.correct).toBe(true)
    expect(reloaded.answerHistory).toHaveLength(1)
    expect(values.get('stackwise:binary-search-trees-progress')).toBe(old)
  })

  it('carries only answers that still match an AVL question and its options', () => {
    const legacy = binarySearchTreeQuestions.filter(({ lessonId }) => lessonId === 'avl-trees')
    expect([...carriedQuestionIds].sort()).toEqual(legacy.map(({ id }) => id).sort())
    for (const question of legacy) {
      const current = avlPracticeQuestions.find(({ id }) => id === question.id)
      expect(current?.kind === 'choice' && current.options).toEqual(question.options)
      expect(current?.kind === 'choice' && current.correctOptionId).toBe(question.correctOptionId)
      expect(question.options.map(({ id }) => id)).toEqual(carriedOptionIds)
    }
    const entry = (questionId: string, answer: unknown, checkedAt: number) => ({ questionId, answer, correct: false, checkedAt })
    const storage = { getItem: (key: string) => key !== 'stackwise:binary-search-trees-progress' ? null : JSON.stringify({
      questionResults: { 'avl-removed': { attempted: true, correct: true } },
      answerHistory: [entry('avl-rr-insertion', 'Z', 1), entry('avl-rr-insertion', ['A'], 2), entry('avl-removed', 'A', 3), entry('avl-ll-insertion', 'B', 4)],
    }) }
    const carried = loadModuleProgress('avl-trees', storage)
    expect(carried.questionResults).toEqual({})
    expect(carried.answerHistory?.map(({ questionId }) => questionId)).toEqual(['avl-ll-insertion'])
  })

  it('does not list order tokens in answer order', () => {
    for (const question of [...bstPracticeQuestions, ...avlPracticeQuestions]) {
      if (question.kind !== 'order') continue
      expect(question.tokens.slice(0, question.expected.length), question.id).not.toEqual(question.expected)
    }
  })
})

describe('tree practice publication gate', () => {
  afterEach(() => { vi.doUnmock('@/content/publication'); vi.unstubAllEnvs(); vi.resetModules() })

  it.each([['', false], ['1', true]])('with review candidates "%s" enables both: %s', async (flag, enabled) => {
    vi.stubEnv('STKWISE_REVIEW_CANDIDATES', flag)
    vi.stubEnv('STKWISE_INCLUDE_DRAFTS', '0')
    const actual = await vi.importActual<typeof import('@/content/publication')>('@/content/publication')
    vi.resetModules()
    vi.doMock('@/content/publication', () => ({ ...actual,
      approvedBstPractice: { revision: '', evidence: '' },
      approvedAvlPractice: { revision: '', evidence: '' },
    }))
    const gate = await import('@/features/practice/tree-practice-enabled')
    expect([gate.bstPracticeEnabled, gate.avlPracticeEnabled]).toEqual([enabled, enabled])
  })
})

describe('released tree assessments', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })
  it.each([['0', true], ['1', false]])('internal draft export %s enables scored assessments: %s', async (drafts, enabled) => {
    vi.stubEnv('STKWISE_INCLUDE_DRAFTS', drafts)
    vi.stubEnv('STKWISE_REVIEW_CANDIDATES', '0')
    vi.resetModules()
    const gate = await import('@/features/practice/tree-practice-enabled')
    expect([gate.bstPracticeEnabled, gate.avlPracticeEnabled]).toEqual([enabled, enabled])
  })
})

describe('one approved tree assessment', () => {
  afterEach(() => { vi.doUnmock('@/content/publication'); vi.unstubAllEnvs(); vi.resetModules() })

  const approval = (value: unknown) => ({ revision: createHash('sha256').update(JSON.stringify(value)).digest('hex'), evidence: 'test' })
  const none = { revision: '', evidence: '' }
  const tree = summarizeModule(learningModules.find(({ id }) => id === 'binary-search-trees')!)

  it.each([['binary-search-trees', 'avl-trees'], ['avl-trees', 'binary-search-trees']])('%s scored alone keeps %s on its review questions', async (scored, plain) => {
    const actual = await vi.importActual<typeof import('@/content/publication')>('@/content/publication')
    vi.stubEnv('STKWISE_REVIEW_CANDIDATES', '')
    vi.resetModules()
    vi.doMock('@/content/publication', () => ({ ...actual,
      approvedBstPractice: scored === 'binary-search-trees' ? approval([bstPracticeQuestions, bstBlueprint]) : none,
      approvedAvlPractice: scored === 'avl-trees' ? approval([avlPracticeQuestions, avlBlueprint]) : none,
    }))
    const { withLessonPractice } = await import('@/features/practice/tree-practice-enabled')
    const lessons = withLessonPractice(tree).lessonPractice!
    expect(lessons[scored]).toMatchObject({ scored: true, assessmentId: scored })
    expect(lessons[plain]).toMatchObject({ scored: false, assessmentId: 'binary-search-trees' })
    expect(lessons[plain].questionIds.every((id) => id.startsWith(plain === 'avl-trees' ? 'avl-' : 'bst-'))).toBe(true)
    // An unpublished AVL lesson is absent from the catalog module, so its approval exposes nothing.
    const bstOnly = withLessonPractice({ ...tree, companionLesson: undefined }).lessonPractice
    expect(Object.keys(bstOnly ?? {})).toEqual(scored === 'binary-search-trees' ? ['binary-search-trees'] : [])
  })
})
