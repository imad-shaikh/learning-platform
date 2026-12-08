import type { MetadataRoute } from 'next'
import { articleIds } from '@/content/manifest'
import { learningModules } from '@/lib/modules'
import { sitePath } from '@/lib/site'
import { topics } from '@/lib/topics'

export const dynamic = 'force-static'

function canonicalRoute(path: string) {
  return path.endsWith('/') || path.endsWith('.xml') ? path : `${path}/`
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/learn/',
    '/playground/',
    '/practice/',
    ...topics.map((topic) => `/learn/topic/${topic.slug}/`),
    ...articleIds.map((id) => `/learn/${id}/`),
    ...learningModules.flatMap((module) => [module.simulationHref, module.practiceHref].filter((href): href is string => Boolean(href))),
  ]

  return paths.map((path) => ({ url: sitePath(canonicalRoute(path)) }))
}
