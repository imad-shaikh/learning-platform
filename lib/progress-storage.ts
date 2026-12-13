type ProgressStorage = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Use real browser storage when available. Keep a document-lifetime fallback
 * for failed reads/writes so answering questions never requires storage access.
 * Successful reads still observe external updates.
 */
export function createResilientProgressStorage(getStorage: () => ProgressStorage) {
  const cache = new Map<string, string>()
  const unsaved = new Set<string>()

  return {
    getItem(key: string): string | null {
      if (unsaved.has(key)) return cache.get(key) ?? null
      try {
        const value = getStorage().getItem(key)
        if (value === null) cache.delete(key)
        else cache.set(key, value)
        return value
      } catch {
        return cache.get(key) ?? null
      }
    },
    setItem(key: string, value: string): void {
      cache.set(key, value)
      try {
        getStorage().setItem(key, value)
        unsaved.delete(key)
      } catch {
        unsaved.add(key)
      }
    },
    hasUnsaved(key: string): boolean {
      return unsaved.has(key)
    },
  }
}

const browserStorage = createResilientProgressStorage(() => window.localStorage)
const progressEvent = 'stkwise:progress-change'

const observableStorage = {
  ...browserStorage,
  setItem(key: string, value: string) {
    browserStorage.setItem(key, value)
    window.dispatchEvent(new Event(progressEvent))
  },
}

export function subscribeBrowserProgress(listener: () => void) {
  window.addEventListener(progressEvent, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(progressEvent, listener)
    window.removeEventListener('storage', listener)
  }
}

/** Do not read browser state during static rendering. */
export function browserProgressStorage() {
  return typeof window === 'undefined' ? undefined : observableStorage
}
