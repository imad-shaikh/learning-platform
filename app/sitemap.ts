import type { MetadataRoute } from 'next'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'
import { learnTopicFormulaHref, learnTopicHref } from '@/content/topics'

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
    ...publicCatalog.topicSlugs.map(learnTopicHref),
    ...publicCatalog.formulaTopicSlugs.map(learnTopicFormulaHref),
    ...publicCatalog.lessonIds.map((id) => `/learn/${id}/`),
    ...publicCatalog.modules.flatMap((module) => [
      ...(module.simulationHref ? [module.simulationHref] : []),
      ...(module.questions.length ? [module.practiceHref] : []),
    ]),
  ]

  return paths.map((path) => ({ url: sitePath(canonicalRoute(path)) }))
}
