export interface ModuleProgress {
  answeredQuestionIds: string[]
  challengeComplete: boolean
}

export const loadBalancingProgressKey = 'stackwise:load-balancing-progress'
const legacyLoadBalancingProgressKey = 'signal-forge:load-balancing-progress'
export const moduleProgressKey = (moduleId: string) => `stackwise:${moduleId}-progress`

export type LoadBalancingProgress = ModuleProgress

export const emptyProgress = (): ModuleProgress => ({ answeredQuestionIds: [], challengeComplete: false })

export const loadModuleProgress = (moduleId: string, storage?: Pick<Storage, 'getItem'>): ModuleProgress => {
  if (!storage) return emptyProgress()
  try {
    const raw = storage.getItem(moduleProgressKey(moduleId))
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<ModuleProgress>
    return {
      answeredQuestionIds: Array.isArray(parsed.answeredQuestionIds) ? parsed.answeredQuestionIds.filter((id): id is string => typeof id === 'string') : [],
      challengeComplete: parsed.challengeComplete === true,
    }
  } catch {
    return emptyProgress()
  }
}

export const saveModuleProgress = (moduleId: string, progress: ModuleProgress, storage?: Pick<Storage, 'setItem'>) => {
  storage?.setItem(moduleProgressKey(moduleId), JSON.stringify(progress))
}

export const loadProgress = (storage?: Pick<Storage, 'getItem'>): LoadBalancingProgress => {
  if (!storage) return emptyProgress()
  try {
    const raw = storage.getItem(loadBalancingProgressKey) ?? storage.getItem(legacyLoadBalancingProgressKey)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<LoadBalancingProgress>
    return {
      answeredQuestionIds: Array.isArray(parsed.answeredQuestionIds) ? parsed.answeredQuestionIds.filter((id): id is string => typeof id === 'string') : [],
      challengeComplete: parsed.challengeComplete === true,
    }
  } catch {
    return emptyProgress()
  }
}

export const saveProgress = (progress: LoadBalancingProgress, storage?: Pick<Storage, 'setItem'>) => {
  storage?.setItem(loadBalancingProgressKey, JSON.stringify(progress))
}

export const moduleIsComplete = (progress: ModuleProgress, questionCount: number) =>
  progress.challengeComplete && progress.answeredQuestionIds.length >= questionCount
