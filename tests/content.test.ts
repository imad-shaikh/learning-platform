import { describe, expect, it } from 'vitest'
import { articleIds } from '@/content/manifest'
import { getArticle, getArticles } from '@/lib/content'

describe('content manifest', () => {
  it('keeps all transferred article IDs stable and readable', () => {
    const articles = getArticles()

    expect(articleIds).toHaveLength(23)
    expect(articles).toHaveLength(23)
    expect(articles.map((article) => article.id).sort()).toEqual([...articleIds].sort())
    expect(getArticle('020')?.title).toBe('Load Balancers and Horizontal Scaling')
    expect(getArticle('020')?.pubDate).toBe('October 29 2026')
  })

  it('derives topic membership from article tags', () => {
    expect(getArticle('020')?.topics).toContain('systems')
    expect(getArticle('020')?.topics).toContain('networking')
    expect(getArticle('003')?.topics).toContain('ai-ml')
  })
})
