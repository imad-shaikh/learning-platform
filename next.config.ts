import type { NextConfig } from 'next'
import { getArticleSource } from './content/manifest'
import { approvedLessons, matchesApproval } from './content/publication'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const exportCachingLesson = process.env.STKWISE_REVIEW_CANDIDATES === '1' ||
  process.env.STKWISE_INCLUDE_DRAFTS === '1' ||
  matchesApproval(approvedLessons['019'], getArticleSource('019')?.revision)

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  env: { STKWISE_EXPORT_CACHING_LESSON: exportCachingLesson ? '1' : '0' },
  turbopack: {
    // Client references are discovered before the route's runtime visibility check.
    resolveAlias: exportCachingLesson ? undefined : {
      '@/features/simulations/caching/lesson/lru-get-exercise': false,
    },
  },
}

export default nextConfig
