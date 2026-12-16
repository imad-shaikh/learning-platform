import { describe, expect, it } from 'vitest'
import { getModuleByArticleId, getModulesForTopic, learningModules } from '@/content/modules'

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

  it('registers the BST article, visualizer, and question bank once', () => {
    const module = getModuleByArticleId('binary-search-trees')

    expect(module?.id).toBe('binary-search-trees')
    expect(module?.simulationHref).toBe('/playground/binary-search-trees')
    expect(module?.practiceHref).toBe('/practice/binary-search-trees')
    const questionIds = module?.questions.map(({ id }) => id) ?? []
    expect(questionIds).toEqual(expect.arrayContaining([
      'bst-level-order-fifo', 'bst-extrema-spines', 'bst-neighbor-subtree-ancestor', 'bst-absent-vs-no-neighbor',
    ]))
    expect(new Set(questionIds).size).toBe(questionIds.length)
  })

  it('connects the AVL lesson to the existing tree module and question bank', () => {
    const module = getModuleByArticleId('binary-search-trees')!
    expect(getModuleByArticleId('avl-trees')).toBe(module)
    expect(module.companionLesson?.simulationHref).toBe(`${module.simulationHref}/?tree=avl`)
    const firstAvlQuestion = module.questions.findIndex((question) => question.id === 'avl-rr-insertion')
    expect(module.questions[firstAvlQuestion - 1]?.id).toBe('bst-absent-vs-no-neighbor')
    expect(module.questions.slice(firstAvlQuestion).every((question) => question.lessonId === 'avl-trees')).toBe(true)
  })

  it('only exposes modules that belong to a topic', () => {
    expect(getModulesForTopic('systems').map((module) => module.id)).toEqual(['load-balancing', 'caching'])
    expect(getModulesForTopic('data-structures-algorithms').map((module) => module.id)).toEqual(['binary-search-trees'])
    expect(getModulesForTopic('cloud')).toEqual([])
  })
})
