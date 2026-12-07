import fs from 'node:fs'
import path from 'node:path'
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

  it('orders lessons by actual publication date', () => {
    const timestamps = getArticles().map((article) => Date.parse(article.pubDate))
    expect(timestamps).toEqual([...timestamps].sort((a, b) => b - a))
  })

  it('derives topic membership from article tags', () => {
    expect(getArticle('020')?.topics).toContain('systems')
    expect(getArticle('020')?.topics).toContain('networking')
    expect(getArticle('003')?.topics).toContain('ai-ml')
  })
})


describe('preserved educational content', () => {
  it('keeps publication metadata and referenced local images intact', () => {
    for (const id of articleIds) {
      const article = getArticle(id)!
      expect(article.title.trim()).not.toBe('')
      expect(Number.isNaN(Date.parse(article.pubDate))).toBe(false)
      expect(article.source.trim()).not.toBe('')
      expect(article.heroImage).toBeTruthy()
      const images = [article.heroImage, ...Array.from(article.source.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g), (match) => match[1])]
      for (const image of images) {
        if (image?.startsWith('/') && !image.startsWith('//')) {
          expect(fs.existsSync(path.join(process.cwd(), 'public', image)), image).toBe(true)
        }
      }
    }
  })
})
