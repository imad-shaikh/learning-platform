import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { articleIds, type ArticleId } from '@/content/manifest'
import { getArticleIllustration } from '@/lib/article-illustrations'
import { topicsForTags, type TopicSlug } from '@/lib/topics'

const articlesDirectory = path.join(process.cwd(), 'content', 'articles')

export type ArticleMeta = {
  id: ArticleId
  title: string
  description: string
  pubDate: string
  dateLabel: string
  heroImage?: string
  badge?: string
  tags: string[]
  topics: TopicSlug[]
}

export type Article = ArticleMeta & {
  source: string
}

function asString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function dateLabel(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return value

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function readArticle(id: ArticleId): Article {
  const filePath = path.join(articlesDirectory, `${id}.md`)
  const raw = fs.readFileSync(filePath, 'utf8')
  const parsed = matter(raw)
  const title = asString(parsed.data.title, `Article ${id}`)
  const description = asString(parsed.data.description)
  const pubDate = asString(parsed.data.pubDate)
  const tags = asStringArray(parsed.data.tags)

  return {
    id,
    title,
    description,
    pubDate,
    dateLabel: dateLabel(pubDate),
    heroImage: asString(parsed.data.heroImage) || getArticleIllustration(id),
    badge: asString(parsed.data.badge) || undefined,
    tags,
    topics: topicsForTags(tags),
    source: parsed.content.trim(),
  }
}

const allArticles = articleIds.map(readArticle).sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate))

export function getArticles(options?: { topic?: TopicSlug; limit?: number }) {
  const filtered = options?.topic
    ? allArticles.filter((article) => article.topics.includes(options.topic as TopicSlug))
    : allArticles

  return options?.limit ? filtered.slice(0, options.limit) : filtered
}

export function getArticle(id: string) {
  return allArticles.find((article) => article.id === id)
}

export function getArticleIds() {
  return [...articleIds]
}

export function getArticleCount() {
  return allArticles.length
}
