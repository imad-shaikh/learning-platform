import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

export type ArticleId = string

export type AssetProvenance = {
  source: string
  license: string
  attribution?: string
}

export type ArticleFrontmatter = {
  internalName?: unknown
  title?: unknown
  description?: unknown
  pubDate?: unknown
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
}

const defaultArticlesDirectory = path.join(process.cwd(), 'content', 'articles')
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function requireString(value: unknown, field: string, filename: string) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${filename}: ${field} must be a non-empty string`)
  }

  return value.trim()
}

function validateFrontmatter(data: ArticleFrontmatter, filename: string) {
  const id = requireString(data.internalName, 'internalName', filename)
  const title = requireString(data.title, 'title', filename)
  const description = requireString(data.description, 'description', filename)
  const pubDate = requireString(data.pubDate, 'pubDate', filename)

  if (!/^\d{3}$/.test(id)) throw new Error(`${filename}: internalName must be a three-digit stable ID`)
  if (Number.isNaN(Date.parse(pubDate))) throw new Error(`${filename}: pubDate must be a valid date`)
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
  const files = fs.readdirSync(directory).filter((file) => file.endsWith('.md')).sort()
  const sources = files.map((filename) => {
    const slug = filename.replace(/\.md$/, '')
    if (!slugPattern.test(slug)) throw new Error(`${filename}: filename must be a lowercase kebab-case slug`)

    const filePath = path.join(directory, filename)
    const parsed = matter(fs.readFileSync(filePath, 'utf8'))
    validateFrontmatter(parsed.data, filename)
    validateLocalImage(parsed.data, filename)

    return {
      id: String(parsed.data.internalName).trim(),
      slug,
      filename,
      filePath,
      data: parsed.data as ArticleFrontmatter,
      content: parsed.content.trim(),
    }
  })

  const ids = new Set<string>()
  const slugs = new Set<string>()
  for (const source of sources) {
    if (ids.has(source.id)) throw new Error(`Duplicate article internalName: ${source.id}`)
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
