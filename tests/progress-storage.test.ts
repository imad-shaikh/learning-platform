import { describe, expect, it } from 'vitest'
import { emptyProgress, loadModuleProgress, moduleProgressKey, recordQuestionResult, saveModuleProgress } from '@/features/assessment/progress'
import { createResilientProgressStorage } from '@/features/assessment/progress-storage'

describe('resilient browser progress storage', () => {
  it('preserves successive answers if storage access is denied', () => {
    const storage = createResilientProgressStorage(() => { throw new Error('blocked') })
    const first = recordQuestionResult(loadModuleProgress('caching', storage), 'one', true)
    saveModuleProgress('caching', first, storage)
    const second = recordQuestionResult(loadModuleProgress('caching', storage), 'two', false)
    saveModuleProgress('caching', second, storage)
    expect(loadModuleProgress('caching', storage)).toEqual(second)
    expect(loadModuleProgress('other', storage)).toEqual(emptyProgress())
    expect(storage.hasUnsaved(moduleProgressKey('caching'))).toBe(true)
  })

  it('retains prior data and unsaved answers if writes fail', () => {
    const key = moduleProgressKey('caching')
    const original = { ...recordQuestionResult(emptyProgress(), 'one', true), challengeComplete: true }
    let persisted = JSON.stringify(original)
    let blocked = true
    const storage = createResilientProgressStorage(() => ({
      getItem: () => persisted,
      setItem: (_key, value) => {
        if (blocked) throw new Error('quota')
        persisted = value
      },
    }))
    const next = recordQuestionResult(loadModuleProgress('caching', storage), 'two', true)
    saveModuleProgress('caching', next, storage)
    expect(loadModuleProgress('caching', storage)).toEqual(next)
    expect(JSON.parse(persisted)).toEqual(original)
    expect(storage.hasUnsaved(key)).toBe(true)
    blocked = false
    saveModuleProgress('caching', next, storage)
    expect(JSON.parse(persisted)).toEqual(next)
    expect(storage.hasUnsaved(key)).toBe(false)
  })

  it('observes external updates and removals while storage works', () => {
    let persisted: string | null = null
    const storage = createResilientProgressStorage(() => ({
      getItem: () => persisted,
      setItem: (_key, value) => { persisted = value },
    }))
    saveModuleProgress('caching', emptyProgress(), storage)
    const updated = recordQuestionResult(emptyProgress(), 'external', true)
    persisted = JSON.stringify(updated)
    expect(loadModuleProgress('caching', storage)).toEqual(updated)
    persisted = null
    expect(loadModuleProgress('caching', storage)).toEqual(emptyProgress())
  })

  it('retains the last successful read during a temporary read failure', () => {
    const progress = recordQuestionResult(emptyProgress(), 'one', true)
    let blocked = false
    const storage = createResilientProgressStorage(() => ({
      getItem: () => {
        if (blocked) throw new Error('blocked')
        return JSON.stringify(progress)
      },
      setItem: () => {},
    }))
    expect(loadModuleProgress('caching', storage)).toEqual(progress)
    blocked = true
    expect(loadModuleProgress('caching', storage)).toEqual(progress)
  })
})
