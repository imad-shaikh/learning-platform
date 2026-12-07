import type { MetadataRoute } from 'next'
import { articleIds } from '@/content/manifest'
import { learningModules } from '@/lib/modules'
import { sitePath } from '@/lib/site'
import { topics } from '@/lib/topics'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/learn/',
    '/playground/',
    '/practice/',
    ...topics.map((topic) => `/learn/topic/${topic.slug}/`),
    ...articleIds.map((id) => `/learn/${id}/`),
    ...learningModules.flatMap((module) => [module.simulationHref, module.practiceHref]),
  ]

  return paths.map((path) => ({ url: sitePath(path) }))
}
