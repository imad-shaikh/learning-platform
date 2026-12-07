const legacyIllustrationsBySlug: Record<string, string> = {
  'learn-technical-concepts': '/article-illustrations/learning-notes.svg',
  'linux-command-line': '/article-illustrations/terminal.svg',
  'how-the-web-works': '/article-illustrations/web-request.svg',
  'apis-explained': '/article-illustrations/api-contract.svg',
  'git-beyond-the-basics': '/article-illustrations/git-branches.svg',
  'sql-vs-nosql': '/article-illustrations/database-schema.svg',
  'authentication-vs-authorization': '/article-illustrations/auth-boundary.svg',
  'docker-for-beginners': '/article-illustrations/containers.svg',
  'caching-in-system-design': '/article-illustrations/cache-layer.svg',
  'load-balancers-and-horizontal-scaling': '/article-illustrations/load-balancer.svg',
  'queues-and-background-jobs': '/article-illustrations/job-queue.svg',
  'monitoring-logging-debugging-production-systems': '/article-illustrations/observability.svg',
  'software-engineering-learning-roadmap': '/article-illustrations/roadmap.svg',
}

export const getArticleIllustration = (slug: string) => legacyIllustrationsBySlug[slug] ?? '/article-illustrations/default.svg'
