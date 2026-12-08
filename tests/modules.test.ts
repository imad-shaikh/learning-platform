import { describe, expect, it } from 'vitest'
import { getModuleByArticleId, getModulesForTopic, learningModules } from '@/lib/modules'

describe('learning module registry', () => {
  it('connects the load-balancing article to its reusable experiences', () => {
    const module = getModuleByArticleId('020')

    expect(module?.id).toBe('load-balancing')
    expect(module?.simulationHref).toBe('/playground/load-balancing')
    expect(module?.practiceHref).toBe('/practice/load-balancing')
    expect(module?.questions).toHaveLength(7)
  })

  it('registers caching alongside load balancing without changing article IDs', () => {
    const module = getModuleByArticleId('019')

    expect(module?.id).toBe('caching')
    expect(module?.simulationHref).toBe('/playground/caching')
    expect(module?.questions).toHaveLength(6)
  })

  it('only exposes modules that belong to a topic', () => {
    expect(getModulesForTopic('systems')).toEqual(learningModules)
    expect(getModulesForTopic('cloud')).toEqual([])
  })
})
