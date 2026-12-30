'use client'

import { useEffect, useRef, useState } from 'react'
import type { PracticeAnswer, PracticeQuestion } from '@/content/questions/types'
import { browserProgressStorage, subscribeBrowserProgress } from './progress-storage'
import { emptyProgress, loadModuleProgress, moduleProgressKey, saveModuleProgress, type ModuleProgress } from './progress'
import type { PracticeDraft, PracticeMode } from './practice-draft'
import { checkPracticeAnswers, finishPractice, selectPracticeQuestions, startPractice, type PracticeBlueprint } from './practice-session'

type LocalSession = { draft: PracticeDraft; deadline?: number }

// `assessmentId` is the storage scope for one assessment. It defaults to the moduleId, preserving existing
// single-assessment modules, but a module with per-lesson banks passes each lesson's id so BST and AVL keep
// separate drafts, mastery evidence and pass flags under their own progress keys.
export function usePracticeSession(moduleId: string, bank: readonly PracticeQuestion[], blueprint: PracticeBlueprint, assessmentId: string = moduleId) {
  const [progress, setProgress] = useState(emptyProgress)
  const [ready, setReady] = useState(false)
  const [draftKey, setDraftKey] = useState<'practiceDraft' | 'practiceReviewDraft'>()
  const [local, setLocal] = useState<LocalSession>()
  const latestLocal = useRef<LocalSession>(undefined)
  function updateLocal(next?: LocalSession) {
    latestLocal.current = next
    setLocal(next)
  }
  const storage = browserProgressStorage()
  function matchingDraft(saved?: PracticeDraft) {
    return saved?.queue.every((id) => bank.some((question) => question.id === id)) ? saved : undefined
  }
  const savedDraft = matchingDraft(progress.practiceDraft)
  const savedReview = matchingDraft(progress.practiceReviewDraft)
  const draft = local?.draft ?? (draftKey ? matchingDraft(progress[draftKey]) : undefined)
  const deadline = local?.deadline

  useEffect(() => {
    const read = () => setProgress(loadModuleProgress(assessmentId, browserProgressStorage()))
    read()
    setReady(true)
    return subscribeBrowserProgress(read)
  }, [assessmentId])

  function save(next: ModuleProgress) {
    saveModuleProgress(assessmentId, next, storage)
    setProgress(next)
  }

  function start(mode: PracticeMode, minutes = 0) {
    const current = loadModuleProgress(assessmentId, storage)
    const key = mode === 'review' ? 'practiceReviewDraft' : 'practiceDraft'
    const saved = matchingDraft(current[key])
    if (mode !== 'timed' && saved && !saved.finished) {
      updateLocal()
      setDraftKey(key)
      return
    }
    const queue = selectPracticeQuestions(bank, current, blueprint, mode)
    if (!queue.length) return
    const next = startPractice(crypto.randomUUID(), mode, queue)
    if (mode === 'timed') {
      updateLocal({ draft: next, deadline: Date.now() + minutes * 60_000 })
    } else {
      updateLocal()
      save({ ...current, [key]: next })
      setDraftKey(key)
    }
  }

  function startQuestion(questionId: string) {
    if (!bank.some(({ id }) => id === questionId)) return
    // Grade normally and keep the learner's saved session available to resume.
    updateLocal({ draft: startPractice(crypto.randomUUID(), 'standard', [questionId]) })
  }

  function change(update: (active: PracticeDraft, current: ModuleProgress) => { draft: PracticeDraft; progress: ModuleProgress }) {
    if (!draft) return
    const current = loadModuleProgress(assessmentId, storage)
    const activeLocal = latestLocal.current
    const active = activeLocal?.draft ?? (draftKey ? current[draftKey] : undefined)
    if (!active || active.id !== draft.id || active.finished) return
    const next = update(active, current)
    if (activeLocal) {
      updateLocal({ ...activeLocal, draft: next.draft })
      if (current !== next.progress) save(next.progress)
    } else if (draftKey) {
      save({ ...next.progress, [draftKey]: next.draft })
    }
  }

  function answer(questionId: string, value: PracticeAnswer) {
    if (deadline && Date.now() >= deadline) return
    change((active, current) => ({
      draft: Object.hasOwn(active.checked, questionId) ? active :
        { ...active, answers: { ...active.answers, [questionId]: value } },
      progress: current,
    }))
  }

  function move(index: number) {
    change((active, current) => ({
      draft: { ...active, index: Math.min(Math.max(0, index), active.queue.length - 1) },
      progress: current,
    }))
  }

  function check() {
    change((active, current) => checkPracticeAnswers(active, current, bank, [active.queue[active.index]]))
  }

  function finish() {
    change((active, current) => {
      const next = active.mode === 'timed' ? checkPracticeAnswers(active, current, bank, active.queue) :
        { draft: active, progress: current }
      return finishPractice(next.draft, next.progress, bank, blueprint)
    })
  }

  function overview() {
    updateLocal()
    setDraftKey(undefined)
  }

  return {
    ready, progress, draft, savedDraft, savedReview, deadline, start, startQuestion, answer, move, check, finish, overview,
    resume: () => setDraftKey('practiceDraft'),
    unsaved: storage?.hasUnsaved(moduleProgressKey(assessmentId)) ?? false,
  }
}
