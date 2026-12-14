import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { lessonFormulas } from './formulas'

export type ArticleId = string

export type AssetProvenance = {
  source: string
  license: string
  attribution?: string
}

export type ArticleFrontmatter = {
  id?: unknown
  internalName?: unknown
  title?: unknown
  description?: unknown
  pubDate?: unknown
  learningOrder?: unknown
  heroImage?: unknown
  badge?: unknown
  tags?: unknown
  sources?: unknown
  assetProvenance?: unknown
}

export type ArticleSource = {
  id: ArticleId
  slug: string
  filename: string
  filePath: string
  data: ArticleFrontmatter
  content: string
  revision: string
}

const defaultArticlesDirectory = path.join(process.cwd(), 'content', 'articles')
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const stableIdPattern = /^(?:\d+|[a-z0-9]+(?:-[a-z0-9]+)*)$/
const articleExtensionPattern = /\.(md|mdx)$/i

function requireString(value: unknown, field: string, filename: string) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${filename}: ${field} must be a non-empty string`)
  }

  return value.trim()
}

function validateFrontmatter(data: ArticleFrontmatter, filename: string, sourceSlug: string) {
  const explicitId = data.id ?? data.internalName
  const id = requireString(explicitId ?? sourceSlug, explicitId === undefined ? 'filename-derived id' : 'id', filename)
  const title = requireString(data.title, 'title', filename)
  const description = requireString(data.description, 'description', filename)
  const pubDate = requireString(data.pubDate, 'pubDate', filename)

  if (!stableIdPattern.test(id)) throw new Error(`${filename}: id must be numeric or lowercase kebab-case`)
  if (data.id !== undefined && data.internalName !== undefined && String(data.id).trim() !== String(data.internalName).trim()) {
    throw new Error(`${filename}: id and internalName must identify the same article`)
  }
  if (Number.isNaN(Date.parse(pubDate))) throw new Error(`${filename}: pubDate must be a valid date`)
  if (typeof data.learningOrder !== 'undefined' && (!Number.isInteger(data.learningOrder) || Number(data.learningOrder) < 0)) {
    throw new Error(`${filename}: learningOrder must be a non-negative integer`)
  }
  if (typeof data.tags !== 'undefined' && (!Array.isArray(data.tags) || data.tags.length === 0 || data.tags.some((tag) => typeof tag !== 'string' || tag.trim() === ''))) {
    throw new Error(`${filename}: tags must be a non-empty string array`)
  }

  const tags = Array.isArray(data.tags) ? data.tags.map((tag) => String(tag).trim().toLowerCase()) : []
  if (new Set(tags).size !== tags.length) throw new Error(`${filename}: tags must be unique`)

  if (typeof data.sources !== 'undefined' && (!Array.isArray(data.sources) || data.sources.some((source) => typeof source !== 'string' || source.trim() === ''))) {
    throw new Error(`${filename}: sources must be a string array`)
  }

  if (typeof data.assetProvenance !== 'undefined') {
    if (!data.assetProvenance || typeof data.assetProvenance !== 'object' || Array.isArray(data.assetProvenance)) {
      throw new Error(`${filename}: assetProvenance must be an object`)
    }

    const provenance = data.assetProvenance as Record<string, unknown>
    requireString(provenance.source, 'assetProvenance.source', filename)
    requireString(provenance.license, 'assetProvenance.license', filename)
    if (typeof provenance.attribution !== 'undefined') requireString(provenance.attribution, 'assetProvenance.attribution', filename)
  }

  if (typeof data.heroImage !== 'undefined' && typeof data.heroImage !== 'string') {
    throw new Error(`${filename}: heroImage must be a string`)
  }

  return { id, title, description, pubDate }
}

function validateLocalImage(data: ArticleFrontmatter, filename: string) {
  if (typeof data.heroImage !== 'string' || !data.heroImage.startsWith('/') || data.heroImage.startsWith('//')) return

  const publicPath = path.join(process.cwd(), 'public', data.heroImage)
  if (!fs.existsSync(publicPath)) throw new Error(`${filename}: heroImage does not exist in public/: ${data.heroImage}`)
}

export function discoverArticleSources(directory = defaultArticlesDirectory): ArticleSource[] {
  const files = fs.readdirSync(directory).filter((file) => articleExtensionPattern.test(file)).sort()
  const sources = files.map((filename) => {
    const slug = filename.replace(articleExtensionPattern, '')
    if (!slugPattern.test(slug)) throw new Error(`${filename}: filename must be a lowercase kebab-case slug`)

    const filePath = path.join(directory, filename)
    const raw = fs.readFileSync(filePath, 'utf8')
    const parsed = matter(raw)
    const { id } = validateFrontmatter(parsed.data, filename, slug)
    validateLocalImage(parsed.data, filename)
    const hash = createHash('sha256').update(raw)
    const formulas = lessonFormulas.filter(({ lessonId }) => lessonId === id)
    // A change to the displayed formula or its definitions requires fresh lesson approval.
    if (formulas.length) hash.update('\0').update(JSON.stringify(formulas))

    return {
      id,
      slug,
      filename,
      filePath,
      data: parsed.data as ArticleFrontmatter,
      content: parsed.content.trim(),
      revision: hash.digest('hex'),
    }
  })

  const ids = new Set<string>()
  const slugs = new Set<string>()
  for (const source of sources) {
    if (ids.has(source.id)) throw new Error(`Duplicate article id: ${source.id}`)
    if (slugs.has(source.slug)) throw new Error(`Duplicate article slug: ${source.slug}`)
    ids.add(source.id)
    slugs.add(source.slug)
  }

  return sources
}

export const articleSources = discoverArticleSources()
export const articleIds = articleSources.map((source) => source.id)

export function getArticleSource(id: string) {
  return articleSources.find((source) => source.id === id)
}

export function getArticleSourceBySlug(slug: string) {
  return articleSources.find((source) => source.slug === slug)
}
