import { describe, expect, it } from 'vitest'
import { topics } from '@/lib/topics'

describe('topic taxonomy', () => {
  it('contains the six foundation topics', () => {
    expect(topics.map((topic) => topic.slug)).toEqual([
      'systems',
      'ai-ml',
      'computer-architecture',
      'networking',
      'cloud',
      'security',
    ])
  })
})
