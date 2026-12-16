import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { articleIds, articleSources } from '@/content/manifest'
import { getArticle, getArticleBySlug, getArticleHeadings, getArticles, getCurriculum, getTopicArticles, splitArticleReferences } from '@/content/lessons'

describe('content manifest', () => {
  it('discovers every descriptive article file without a manual inventory', () => {
    const articles = getArticles()
    const articleFiles = fs.readdirSync(path.join(process.cwd(), 'content', 'articles'))
      .filter((file) => /\.(md|mdx)$/i.test(file))
      .sort()

    expect(new Set(articleIds).size).toBe(articleIds.length)
    expect(articleFiles).toEqual(articleSources.map((source) => source.filename).sort())
    expect(articles).toHaveLength(articleIds.length)
    expect(articles.map((article) => article.id).sort()).toEqual([...articleIds].sort())
    expect(articles.every((article) => article.slug.length > 0)).toBe(true)
    expect(getArticle('020')?.title).toBe('Load Balancers and Horizontal Scaling')
    expect(getArticle('020')?.pubDate).toBe('October 29 2026')
    expect(getArticleBySlug('load-balancers-and-horizontal-scaling')?.id).toBe('020')
  })

  it('orders lessons by actual publication date', () => {
    const timestamps = getArticles().map((article) => Date.parse(article.pubDate))
    expect(timestamps).toEqual([...timestamps].sort((a, b) => b - a))
  })

  it('uses deterministic topic ordering and stable heading anchors', () => {
    const systems = getTopicArticles('systems')
    expect(systems.map((article) => article.id)).toEqual(getTopicArticles('systems').map((article) => article.id))

    expect(getArticleHeadings('## Overview\n### Details\n## Overview')).toEqual([
      { level: 2, title: 'Overview', id: 'overview' },
      { level: 3, title: 'Details', id: 'details' },
      { level: 2, title: 'Overview', id: 'overview-2' },
    ])
  })

  it('shares curriculum order with the catalog and starts by the configured lesson', () => {
    const systems = getTopicArticles('systems').map(({ id }) => id)
    expect(systems[0]).toBe('020')
    expect(getCurriculum().find(({ slug }) => slug === 'systems')?.lessonIds).toEqual(systems)
  })

  it('separates internal citations without changing the preceding lesson anchors', () => {
    const article = getArticle('avl-trees')!
    const { body, references } = splitArticleReferences(article.source)
    const original = getArticleHeadings(article.source)
    expect(getArticleHeadings(body)).toEqual(original.slice(0, -1))
    expect(references).toContain('MIT 6.006')
    const inlineSection = '## Sources\nKeep these in the body.\n## Outro'
    expect(splitArticleReferences(inlineSection)).toEqual({ body: inlineSection })
  })

  it('derives topic membership from article tags', () => {
    expect(getArticle('020')?.topics).toContain('systems')
    expect(getArticle('020')?.topics).toContain('networking')
    expect(getArticle('003')?.topics).toContain('ai-ml')
  })

  it('discovers AVL as the next data structures lesson after BSTs', () => {
    const topicIds = getTopicArticles('data-structures-algorithms').map(({ id }) => id)
    const bstIndex = topicIds.indexOf('binary-search-trees')
    expect(topicIds[bstIndex + 1]).toBe('avl-trees')
    expect(getArticleBySlug('avl-trees')?.assetProvenance?.attribution).toBe('Stackwise')
  })

  it('keeps article Markdown inside the trusted local-content boundary', () => {
    for (const id of articleIds) {
      const source = getArticle(id)!.source
      expect(source).not.toMatch(/<script\b/i)
      expect(source).not.toMatch(/javascript:/i)
      expect(source).not.toMatch(/\son[a-z]+\s*=/i)
    }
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
