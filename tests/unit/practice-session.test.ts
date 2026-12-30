import { describe, expect, it } from 'vitest'
import { cachingPracticeQuestions as bank } from '@/content/questions/caching-pilot'
import { learningModules } from '@/content/modules'
import { resolveQuestionReference } from '@/features/practice/question-references'
import { cachingBlueprint as blueprint } from '@/content/questions/caching-blueprint'
import { gradePracticeAnswer, hasPracticeAnswer, type PracticeQuestion } from '@/content/questions/types'
import { checkPracticeAnswers, finishPractice, lessonIsFinished, practiceEvidence, selectPracticeQuestions, startPractice } from '@/features/assessment/practice-session'
import { emptyProgress, loadModuleProgress, moduleIsComplete, recordQuestionResult, type ModuleProgress } from '@/features/assessment/progress'
import { createCache, requestCache, type CachePolicy } from '@/features/simulations/caching/engine/cache'

const ids = blueprint.families.map((family) => `caching-${family}`)
const key = (question: PracticeQuestion) => question.kind === 'choice' ? question.correctOptionId :
  question.kind === 'order' ? question.expected : question.fields.map(({ value }) => String(value))
const attempted = (questions: typeof bank) => questions.reduce((progress, item) => recordQuestionResult(progress, item.id, true), emptyProgress())

describe('Caching practice pilot', () => {
  it('preserves a fixed, ordered qualifying blueprint and prefers unseen variants on retries', () => {
    expect(bank).toHaveLength(52)
    expect(new Set(bank.map(({ id }) => id)).size).toBe(bank.length)
    expect(ids.map((id) => bank.find((item) => item.id === id)?.family)).toEqual(blueprint.families)
    const prior = attempted(bank.filter(({ id }) => ids.includes(id)))
    const retry = selectPracticeQuestions(bank, prior, blueprint, 'qualifying')
    expect(retry).toHaveLength(10)
    expect(retry.every((id) => !ids.includes(id))).toBe(true)
  })

  it('awards the first pass at 8/10 only after all questions are checked and keeps it sticky', () => {
    const draft = startPractice('initial', 'qualifying', ids)
    draft.answers = Object.fromEntries(bank.filter(({ id }) => ids.includes(id)).map((item) => [item.id, key(item)]))
    const good = checkPracticeAnswers(draft, emptyProgress(), bank, ids)
    expect(good.progress.answerHistory).toHaveLength(10)
    const [, ...remaining] = ids
    const partial = checkPracticeAnswers(draft, emptyProgress(), bank, remaining)
    expect(finishPractice(partial.draft, partial.progress, bank, blueprint).progress.practicePassed).toBeUndefined()
    const checked = { ...good.draft.checked, [ids[0]]: false, [ids[1]]: false }
    const pass = finishPractice({ ...draft, checked }, good.progress, bank, blueprint).progress
    expect(pass.practicePassed).toBe(true)
    checked[ids[2]] = false
    expect(finishPractice({ ...draft, checked }, emptyProgress(), bank, blueprint).progress.practicePassed).toBeUndefined()
    expect(finishPractice({ ...draft, checked }, pass, bank, blueprint).progress.practicePassed).toBe(true)
    for (const mode of ['review', 'timed', 'standard'] as const) {
      expect(finishPractice({ ...good.draft, mode }, emptyProgress(), bank, blueprint).progress.practicePassed).toBeUndefined()
    }
  })

  it('uses the latest family evidence and a short unseen tail before reusing variants', () => {
    const [first, next] = bank.filter(({ family }) => family === 'read-through-owner')
    const checked = recordQuestionResult(recordQuestionResult(emptyProgress(), first.id, true, 'b'), next.id, false, 'c')
    const stats = practiceEvidence(bank, checked)
    expect([stats.latest.size, stats.correct, stats.families, stats.attempted]).toEqual([1, 0, 20, 2])
    expect(selectPracticeQuestions(bank, checked, blueprint, 'review')).toEqual([next.id])
    const prior = attempted(bank.slice(0, -1))
    expect(selectPracticeQuestions(bank, prior, blueprint, 'standard')).toEqual([bank.at(-1)?.id])
    expect(selectPracticeQuestions(bank, attempted(bank), blueprint, 'standard')).toHaveLength(10)
    const timed = selectPracticeQuestions(bank, emptyProgress(), blueprint, 'timed')
    const questions = timed.map((id) => bank.find((item) => item.id === id)!)
    expect(new Set(questions.map(({ family }) => family)).size).toBe(6)
    expect(new Set(questions.map(({ kind }) => kind)).size).toBe(3)
  })

  it('exhausts the bank without repeating a seen question while unseen questions remain', () => {
    const familyById = new Map(bank.map(({ id, family }) => [id, family]))
    const seen = new Set<string>()
    let progress: ModuleProgress = { ...emptyProgress(), practicePassed: true }
    while (seen.size < bank.length) {
      const queue = selectPracticeQuestions(bank, progress, blueprint, 'standard')
      expect(queue.length).toBeGreaterThan(0)
      expect(queue.length).toBeLessThanOrEqual(blueprint.standardSize)
      expect(new Set(queue.map((id) => familyById.get(id))).size).toBe(queue.length)
      for (const id of queue) {
        expect(seen.has(id)).toBe(false)
        seen.add(id)
        progress = recordQuestionResult(progress, id, false)
      }
    }
    expect(seen.size).toBe(bank.length)
    const repeated = selectPracticeQuestions(bank, progress, blueprint, 'standard')
    expect(repeated).toHaveLength(10)
    expect(repeated.every((id) => seen.has(id))).toBe(true)
    expect(progress.practicePassed).toBe(true)
  })

  it('loads legacy progress without inferring answers or qualifying passes', () => {
    const legacy = { ...attempted(bank.slice(0, 6)), challengeComplete: true }
    const read = (value: ModuleProgress) => loadModuleProgress('caching', { getItem: () => JSON.stringify(value) })
    expect(read(legacy)).toEqual(legacy)
    expect(moduleIsComplete(read(legacy), 6)).toBe(true)
    expect(lessonIsFinished(read(legacy), true)).toBe(false)
    expect(lessonIsFinished(read({ ...legacy, learnComplete: true }), false)).toBe(true)
    expect(lessonIsFinished(read({ ...legacy, learnComplete: true }), true)).toBe(false)
    expect(lessonIsFinished(read({ ...legacy, learnComplete: true, practicePassed: true }), true)).toBe(true)
    const draft = startPractice('active', 'qualifying', ids)
    const review = startPractice('review', 'review', [ids[0]])
    const both = read({ ...legacy, practiceDraft: draft, practiceReviewDraft: review })
    expect(both.practiceDraft).toEqual(draft)
    expect(both.practiceReviewDraft).toEqual(review)
  })

  it('accepts decimal tolerance and a valid ordered construction', () => {
    const numeric = bank.find(({ id }) => id === 'caching-metric-calculation')!
    expect(gradePracticeAnswer(numeric, ['62.51', '26.5'])).toBe(true)
    expect(gradePracticeAnswer(numeric, ['62.5101', '26.5'])).toBe(false)
    expect(hasPracticeAnswer(numeric, ['', '26.5'])).toBe(false)
    expect(hasPracticeAnswer(numeric, ['0x3e', '26.5'])).toBe(false)
    const ordered = bank.find(({ id }) => id === 'caching-fifo-trace')!
    expect(gradePracticeAnswer(ordered, ['B', 'C'])).toBe(true)
    expect(gradePracticeAnswer(ordered, ['C', 'B'])).toBe(false)
    expect(hasPracticeAnswer(ordered, ['B', 'B'])).toBe(false)
  })

  it('resolves a canonical Learn anchor for every item', () => {
    const module = learningModules.find(({ id }) => id === 'caching')!
    for (const question of bank) expect(resolveQuestionReference(module, question)?.href, question.id).toMatch(/^\/learn\/019\/#/)
  })

  it('checks weighted means independently against each displayed input', () => {
    const inputs = [
      ['caching-metric-calculation', 5, 3, 4, 64],
      ['caching-metric-calculation--h3-m5-l6-54', 3, 5, 6, 54],
      ['caching-metric-calculation--h7-m3-l4-64', 7, 3, 4, 64],
      ['caching-metric-calculation--h2-m6-l8-40', 2, 6, 8, 40],
      ['caching-metric-calculation--h9-m3-l2-50', 9, 3, 2, 50],
    ] as const
    for (const [id, hits, misses, hit, miss] of inputs) {
      const question = bank.find((item) => item.id === id)!
      const latencies = [...Array(hits).fill(hit), ...Array(misses).fill(miss)]
      const mean = latencies.reduce((sum, value) => sum + value, 0) / latencies.length
      expect(gradePracticeAnswer(question, [String(100 * hits / latencies.length), String(mean)]), id).toBe(true)
    }
    for (const [id, means] of [
      ['caching-latency-transfer', ['34.5', '20']],
      ['caching-latency-transfer--slow-miss', ['12', '7']],
    ] as const) {
      expect(gradePracticeAnswer(bank.find((item) => item.id === id)!, [...means]), id).toBe(true)
    }
  })

  it('cross-checks all trace keys using the production engine', () => {
    const trace = (workload: string[], capacity: number, policy: CachePolicy) => workload.reduce(requestCache,
      createCache({ items: [...new Set(workload)], capacity, policy, cacheLatencyMs: 1, databaseLatencyMs: 2 }))
    for (const question of bank.filter((item) => item.workload)) {
      const { workload, facts, family } = question
      const assumptions = new Map(facts)
      const count = (label: string) => Number.parseInt(assumptions.get(label) ?? '', 10)
      const sequence = workload!
      if (question.kind === 'order') {
        const capacity = count('Capacity')
        if (family === 'policy-compare') {
          const outcomes = (['FIFO', 'LRU', 'LFU'] as const).map((policy) => ({ policy, hits: trace(sequence, capacity, policy).metrics.hits }))
          expect(outcomes.sort((a, b) => b.hits - a.hits).map(({ policy }) => policy), question.id).toEqual(question.expected)
        } else {
          const policy = family === 'fifo-trace' ? 'FIFO' : 'LRU'
          const { entries } = trace(sequence, capacity, policy)
          const ordered = policy === 'FIFO' ? [...entries].sort((a, b) => a.insertedAt - b.insertedAt) : entries
          expect(ordered.map(({ key }) => key), question.id).toEqual(question.expected)
        }
      } else if (question.kind === 'numeric') {
        const capacities = [count('Cache A'), count('Cache B')]
        expect(capacities.every((capacity) => capacity > 0), question.id).toBe(true)
        const results = capacities.map((capacity) => (100 * trace(sequence, capacity, 'LRU').metrics.hitRate).toFixed(2))
        expect(gradePracticeAnswer(question, results), question.id).toBe(true)
      }
    }
  })
})
