import { describe, expect, it } from 'vitest'
import { approvedLessons } from '@/content/publication'
import { cachingBlueprint } from '@/content/questions/caching-blueprint'
import { cachingPracticeQuestions } from '@/content/questions/caching-pilot'
import { isCachingPracticeApproved } from '@/features/practice/caching-practice-enabled'
import { articleSources } from '@/content/manifest'
import { approvedArticleIds, approvedFormulaLessons } from '@/content/catalog'

describe('lesson publication', () => {
  it('requires an explicit approval with evidence for the exact source revision', () => {
    const sources = [
      { id: 'verified', revision: 'one' },
      { id: 'changed', revision: 'two' },
      { id: 'uncited', revision: 'one' },
      { id: 'unreviewed', revision: 'one' },
      { id: 'constructor', revision: 'one' },
    ]
    expect([...approvedArticleIds(sources, {
      verified: { revision: 'one', evidence: 'Reviewed reference' },
      changed: { revision: 'one', evidence: 'Reviewed an older revision' },
      uncited: { revision: 'one', evidence: ' ' },
      nonexistent: { revision: 'one', evidence: 'Reviewed reference' },
    })]).toEqual(['verified'])
  })

  it('includes formula references only for exactly approved lessons belonging to the topic', () => {
    const sources = [{ id: '019', revision: 'updated' }]
    const topicLessons = [{ id: '019' }, { id: '019' }]
    const approvals = { '019': { revision: 'updated', evidence: 'Rendered review' } }

    expect(approvedFormulaLessons(approvedArticleIds(sources, approvals), topicLessons).map(({ id }) => id))
      .toEqual(['hit-rate', 'mean-latency'])
    expect(approvedFormulaLessons(approvedArticleIds(sources, approvals), [{ id: '020' }])).toEqual([])
    expect(approvedFormulaLessons(approvedArticleIds([{ id: '019', revision: 'unreviewed' }], approvals), topicLessons))
      .toEqual([])
  })

  it('keeps actual approval evidence synchronized with the source revision', () => {
    expect([...approvedArticleIds(articleSources, approvedLessons)].sort()).toEqual(Object.keys(approvedLessons).sort())
  })
})

describe('Caching Practice publication', () => {
  it('publishes only the exact reviewed bank and session blueprint', () => {
    expect(isCachingPracticeApproved(cachingPracticeQuestions, cachingBlueprint)).toBe(true)
    const [first, ...rest] = cachingPracticeQuestions
    expect(isCachingPracticeApproved([{ ...first, prompt: 'Unreviewed edit' }, ...rest], cachingBlueprint)).toBe(false)
    expect(isCachingPracticeApproved(cachingPracticeQuestions, { ...cachingBlueprint, passingScore: 9 })).toBe(false)
  })
})
