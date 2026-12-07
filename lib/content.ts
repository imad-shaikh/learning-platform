import { articleIds, articleSources, type ArticleId, type AssetProvenance } from '@/content/manifest'
import { getArticleIllustration } from '@/lib/article-illustrations'
import { topicsForTags, type TopicSlug } from '@/lib/topics'

export type ArticleMeta = {
  id: ArticleId
  slug: string
  title: string
  description: string
  pubDate: string
  dateLabel: string
  heroImage?: string
  badge?: string
  tags: string[]
  topics: TopicSlug[]
  sources?: string[]
  assetProvenance?: AssetProvenance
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

function asAssetProvenance(value: unknown): AssetProvenance | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const provenance = value as Record<string, unknown>
  const source = asString(provenance.source)
  const license = asString(provenance.license)
  if (!source || !license) return undefined
  return {
    source,
    license,
    attribution: asString(provenance.attribution) || undefined,
  }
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

function readArticle(source: (typeof articleSources)[number]): Article {
  const title = asString(source.data.title, `Article ${source.id}`)
  const description = asString(source.data.description)
  const pubDate = asString(source.data.pubDate)
  const tags = asStringArray(source.data.tags)

  return {
    id: source.id,
    slug: source.slug,
    title,
    description,
    pubDate,
    dateLabel: dateLabel(pubDate),
    heroImage: asString(source.data.heroImage) || getArticleIllustration(source.slug),
    badge: asString(source.data.badge) || undefined,
    tags,
    topics: topicsForTags(tags),
    sources: asStringArray(source.data.sources),
    assetProvenance: asAssetProvenance(source.data.assetProvenance),
    source: source.content,
  }
}

const allArticles = articleSources.map(readArticle).sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate))

export function getArticles(options?: { topic?: TopicSlug; limit?: number }) {
  const filtered = options?.topic
    ? allArticles.filter((article) => article.topics.includes(options.topic as TopicSlug))
    : allArticles

  return options?.limit ? filtered.slice(0, options.limit) : filtered
}

export function getArticle(id: string) {
  return allArticles.find((article) => article.id === id)
}

export function getArticleBySlug(slug: string) {
  return allArticles.find((article) => article.slug === slug)
}

export function getArticleIds() {
  return [...articleIds]
}

export function getArticleCount() {
  return allArticles.length
}
