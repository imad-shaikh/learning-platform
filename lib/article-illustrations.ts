import type { ArticleId } from '@/content/manifest'

const illustrations: Partial<Record<ArticleId, string>> = {
  '011': '/article-illustrations/learning-notes.svg',
  '012': '/article-illustrations/terminal.svg',
  '013': '/article-illustrations/web-request.svg',
  '014': '/article-illustrations/api-contract.svg',
  '015': '/article-illustrations/git-branches.svg',
  '016': '/article-illustrations/database-schema.svg',
  '017': '/article-illustrations/auth-boundary.svg',
  '018': '/article-illustrations/containers.svg',
  '019': '/article-illustrations/cache-layer.svg',
  '020': '/article-illustrations/load-balancer.svg',
  '021': '/article-illustrations/job-queue.svg',
  '022': '/article-illustrations/observability.svg',
  '023': '/article-illustrations/roadmap.svg',
}

export const getArticleIllustration = (articleId: ArticleId) => illustrations[articleId]
