import { describe, expect, it } from 'vitest'
import { approvedLessons } from '@/content/publication'
import { articleSources } from '@/content/manifest'
import { approvedArticleIds } from '@/lib/publication'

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

  it('keeps actual approval evidence synchronized with the source revision', () => {
    expect([...approvedArticleIds(articleSources, approvedLessons)].sort()).toEqual(Object.keys(approvedLessons).sort())
  })
})
