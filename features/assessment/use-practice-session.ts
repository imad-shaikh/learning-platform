'use client'

import { useEffect, useRef, useState } from 'react'
import type { PracticeAnswer, PracticeQuestion } from '@/content/questions/types'
import { browserProgressStorage, subscribeBrowserProgress } from './progress-storage'
import { emptyProgress, loadModuleProgress, moduleProgressKey, saveModuleProgress, type ModuleProgress } from './progress'
import type { PracticeDraft, PracticeMode } from './practice-draft'
import { checkPracticeAnswers, finishPractice, selectPracticeQuestions, startPractice, type PracticeBlueprint } from './practice-session'

type LocalSession = { draft: PracticeDraft; deadline?: number }

export function usePracticeSession(moduleId: string, bank: readonly PracticeQuestion[], blueprint: PracticeBlueprint) {
  const [progress, setProgress] = useState(emptyProgress)
  const [ready, setReady] = useState(false)
  const [showDraft, setShowDraft] = useState(false)
  const [local, setLocal] = useState<LocalSession>()
  const latestLocal = useRef<LocalSession>(undefined)
  function updateLocal(next?: LocalSession) {
    latestLocal.current = next
    setLocal(next)
  }
  const storage = browserProgressStorage()
  const savedDraft = progress.practiceDraft?.queue.every((id) => bank.some((question) => question.id === id))
    ? progress.practiceDraft : undefined
  const draft = local?.draft ?? (showDraft ? savedDraft : undefined)
  const deadline = local?.deadline

  useEffect(() => {
    const read = () => setProgress(loadModuleProgress(moduleId, browserProgressStorage()))
    read()
    setReady(true)
    return subscribeBrowserProgress(read)
  }, [moduleId])

  function save(next: ModuleProgress) {
    saveModuleProgress(moduleId, next, storage)
    setProgress(next)
  }

  function start(mode: PracticeMode, minutes = 0) {
    const current = loadModuleProgress(moduleId, storage)
    if ((mode === 'qualifying' || mode === 'standard') && current.practiceDraft && !current.practiceDraft.finished &&
        current.practiceDraft.queue.every((id) => bank.some((question) => question.id === id))) {
      setShowDraft(true)
      return
    }
    const queue = selectPracticeQuestions(bank, current, blueprint, mode)
    if (!queue.length) return
    const next = startPractice(crypto.randomUUID(), mode, queue)
    if (mode === 'review' || mode === 'timed') {
      updateLocal({ draft: next, deadline: mode === 'timed' ? Date.now() + minutes * 60_000 : undefined })
    } else {
      save({ ...current, practiceDraft: next })
      setShowDraft(true)
    }
  }

  function change(update: (active: PracticeDraft, current: ModuleProgress) => { draft: PracticeDraft; progress: ModuleProgress }) {
    if (!draft) return
    const current = loadModuleProgress(moduleId, storage)
    const activeLocal = latestLocal.current
    const active = activeLocal?.draft ?? current.practiceDraft
    if (!active || active.id !== draft.id || active.finished) return
    const next = update(active, current)
    if (activeLocal) {
      updateLocal({ ...activeLocal, draft: next.draft })
      if (current !== next.progress) save(next.progress)
    } else {
      save({ ...next.progress, practiceDraft: next.draft })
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
    setShowDraft(false)
  }

  return {
    ready, progress, draft, savedDraft, deadline, start, answer, move, check, finish, overview,
    resume: () => setShowDraft(true),
    unsaved: storage?.hasUnsaved(moduleProgressKey(moduleId)) ?? false,
  }
}
