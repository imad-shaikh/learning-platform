export interface LoadBalancingProgress {
  answeredQuestionIds: string[]
  challengeComplete: boolean
}

export const loadBalancingProgressKey = 'stackwise:load-balancing-progress'
const legacyLoadBalancingProgressKey = 'signal-forge:load-balancing-progress'

export const emptyProgress = (): LoadBalancingProgress => ({ answeredQuestionIds: [], challengeComplete: false })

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

export const moduleIsComplete = (progress: LoadBalancingProgress, questionCount: number) =>
  progress.challengeComplete && progress.answeredQuestionIds.length >= questionCount
