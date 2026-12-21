import { isPracticeAnswer, type PracticeAnswer } from '@/content/questions/types'

export type PracticeMode = 'qualifying' | 'standard' | 'review' | 'timed'

export interface PracticeDraft {
  id: string
  mode: PracticeMode
  queue: string[]
  index: number
  answers: Record<string, PracticeAnswer>
  checked: Record<string, boolean>
  finished: boolean
}

export function readPracticeDraft(value: unknown): PracticeDraft | undefined {
  if (typeof value !== 'object' || value === null) return
  const draft = value as Partial<PracticeDraft>
  if (typeof draft.id !== 'string' || (draft.mode !== 'qualifying' && draft.mode !== 'standard' && draft.mode !== 'review') ||
      !Array.isArray(draft.queue) || !draft.queue.length || !draft.queue.every((id) => typeof id === 'string') ||
      new Set(draft.queue).size !== draft.queue.length ||
      typeof draft.index !== 'number' || !Number.isInteger(draft.index) || draft.index < 0 || draft.index >= draft.queue.length ||
      typeof draft.finished !== 'boolean') return
  const answers: PracticeDraft['answers'] = {}
  const checked: PracticeDraft['checked'] = {}
  for (const id of draft.queue) {
    const answer = draft.answers?.[id]
    const result = draft.checked?.[id]
    if (isPracticeAnswer(answer)) answers[id] = answer
    if (typeof result === 'boolean' && Object.hasOwn(answers, id)) checked[id] = result
  }
  return { id: draft.id, mode: draft.mode, queue: draft.queue, index: draft.index, finished: draft.finished, answers, checked }
}
