import { articleIds, articleSources, type ArticleId, type AssetProvenance } from '@/content/manifest'
import { getArticleIllustration } from '@/lib/article-illustrations'
import { topics, topicsForTags, type TopicSlug } from '@/lib/topics'

export type ArticleMeta = {
  id: ArticleId
  slug: string
  title: string
  description: string
  pubDate: string
  learningOrder?: number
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

function asNumber(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : undefined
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

function readArticle(source: (typeof articleSources)[number]): Article {
  const title = asString(source.data.title, `Article ${source.id}`)
  const description = asString(source.data.description)
  const pubDate = asString(source.data.pubDate)
  const tags = asStringArray(source.data.tags)
  const startingTopics = topics.filter((topic) => topic.startingArticleId === source.id).map((topic) => topic.slug)

  return {
    id: source.id,
    slug: source.slug,
    title,
    description,
    pubDate,
    learningOrder: asNumber(source.data.learningOrder),
    heroImage: asString(source.data.heroImage) || getArticleIllustration(source.slug),
    badge: asString(source.data.badge) || undefined,
    tags,
    topics: [...new Set([...topicsForTags(tags), ...startingTopics])],
    sources: asStringArray(source.data.sources),
    assetProvenance: asAssetProvenance(source.data.assetProvenance),
    source: source.content,
  }
}

const allArticles = articleSources.map(readArticle).sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate))

function compareTopicArticles(a: ArticleMeta, b: ArticleMeta, startingId: string | undefined) {
  if (a.learningOrder !== b.learningOrder) {
    return (a.learningOrder ?? Infinity) - (b.learningOrder ?? Infinity)
  }
  if ((a.id === startingId) !== (b.id === startingId)) return a.id === startingId ? -1 : 1
  const dateDifference = Date.parse(b.pubDate) - Date.parse(a.pubDate)
  return dateDifference || a.id.localeCompare(b.id, 'en')
}

export function getArticles(options?: { topic?: TopicSlug; limit?: number }) {
  const filtered = options?.topic
    ? allArticles.filter((article) => article.topics.includes(options.topic as TopicSlug))
    : allArticles

  return options?.limit ? filtered.slice(0, options.limit) : filtered
}

export function getArticleCards(): ArticleMeta[] {
  return allArticles.map(({ source, ...preview }) => preview)
}

export function getTopicArticles(topic: TopicSlug) {
  const startingId = topics.find(({ slug }) => slug === topic)?.startingArticleId
  return allArticles.filter((article) => article.topics.includes(topic)).sort((a, b) => compareTopicArticles(a, b, startingId))
}

export function getCurriculum() {
  return topics.map(({ slug }) => ({ slug, lessonIds: getTopicArticles(slug).map(({ id }) => id) }))
}

export type ArticleHeading = {
  level: 2 | 3
  title: string
  id: string
}

export function slugifyHeading(title: string) {
  return title
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || 'section'
}

function locateArticleHeadings(source: string) {
  const counts = new Map<string, number>()
  const usedIds = new Set<string>()
  const headings: Array<{ heading: ArticleHeading; start: number; end: number }> = []
  let fence: string | undefined

  // The lesson authoring convention uses top-level ATX h2/h3 headings.
  // Ignore fenced examples rather than treating their code as article structure.
  for (const match of source.matchAll(/^[^\r\n]*/gm)) {
    const line = match[0]
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && /^[ \t]*$/.test(marker[2])) fence = undefined
      continue
    }
    if (marker) {
      fence = marker[1]
      continue
    }

    const heading = line.match(/^ {0,3}(#{2,3})[ \t]+(.+?)[ \t]*$/)
    if (!heading) continue
    const level = heading[1].length as 2 | 3
    const title = heading[2].replace(/[ \t]+#+[ \t]*$/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim()
    const baseId = slugifyHeading(title)
    let count = counts.get(baseId) ?? 0
    let id = count === 0 ? baseId : `${baseId}-${count + 1}`
    while (usedIds.has(id)) {
      count++
      id = `${baseId}-${count + 1}`
    }
    counts.set(baseId, count + 1)
    usedIds.add(id)
    headings.push({
      heading: { level, title, id },
      start: match.index!,
      end: match.index! + line.length,
    })
  }

  return headings
}

export function getArticleHeadings(source: string): ArticleHeading[] {
  return locateArticleHeadings(source).map(({ heading }) => heading)
}

/** Keep a trailing Sources section available under its original anchor. */
export function splitArticleReferences(source: string) {
  const last = locateArticleHeadings(source).at(-1)
  if (last?.heading.id !== 'sources' || last.heading.level !== 2) return { body: source }
  return { body: source.slice(0, last.start).trimEnd(), references: source.slice(last.end).trim() }
}

/** Return the direct body of a heading, excluding the next heading and its contents. */
export function getArticleSection(source: string, sectionId: string) {
  const headings = locateArticleHeadings(source)
  const index = headings.findIndex(({ heading }) => heading.id === sectionId)
  if (index === -1) return undefined
  const current = headings[index]
  return {
    ...current.heading,
    source: source.slice(current.end, headings[index + 1]?.start ?? source.length).trim(),
  }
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
