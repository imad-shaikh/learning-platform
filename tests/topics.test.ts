import { describe, expect, it } from 'vitest'
import { topics } from '@/content/topics'
import { getTopicArticles } from '@/content/lessons'

describe('topic taxonomy', () => {
  it('contains the foundation topics and the populated DSA category', () => {
    expect(topics.map((topic) => topic.slug)).toEqual([
      'systems',
      'ai-ml',
      'computer-architecture',
      'networking',
      'cloud',
      'security',
      'data-structures-algorithms',
    ])
  })

  it('gives each topic a useful starting point and concept list', () => {
    expect(topics.every((topic) => topic.introduction.length > 0 && topic.concepts.length > 0 && topic.startingArticleId.length > 0)).toBe(true)
  })

  it('includes every curated starting lesson in its topic folder', () => {
    for (const { slug, startingArticleId } of topics) {
      expect(getTopicArticles(slug).map(({ id }) => id)).toContain(startingArticleId)
    }
  })
})
