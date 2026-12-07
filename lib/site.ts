const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://imad-shaikh.github.io'
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const siteUrl = new URL(`${basePath.replace(/\/+$/, '')}/`, siteOrigin)

export function sitePath(path = '/') {
  return new URL(path.replace(/^\/+/, ''), siteUrl).toString()
}
