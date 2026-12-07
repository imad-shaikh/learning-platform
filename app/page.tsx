import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { SiteHeader } from '@/components/site-header'
import { brand } from '@/lib/brand'
import { getArticles, getArticleCount } from '@/lib/content'
import { runSimulation } from '@/lib/load-balancing/simulation'
import { topics } from '@/lib/topics'

const loadBalancingSnapshot = runSimulation({
  arrivalRatePerSecond: 12,
  routingStrategy: 'round-robin',
  servers: [1, 2, 3].map((index) => ({
    id: `service-${index}`,
    weight: 1,
    serviceTimeMs: 250,
    maxConcurrency: 2,
    queueCapacity: 5,
  })),
}, 900, 100)

const completedByServer = loadBalancingSnapshot.completed.reduce<Record<string, number>>((counts, request) => {
  if (request.serverId) counts[request.serverId] = (counts[request.serverId] ?? 0) + 1
  return counts
}, {})

export default function HomePage() {
  const featured = getArticles({ limit: 3 })

  return (
    <div className="page-shell">
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <h1>Understand how technology actually works.</h1>
            <p className="hero-lede">{brand.description}</p>
            <div className="hero-actions">
              <Link href="/learn" className="button button-primary">Start learning <span aria-hidden="true">↗</span></Link>
              <Link href="/playground" className="text-link">Open the playground <span aria-hidden="true">↗</span></Link>
            </div>
            <p className="hero-meta">{getArticleCount()} lessons</p>
          </div>
          <div className="hero-system" aria-label="Load balancing simulation snapshot">
            <div className="system-caption"><span>Generated snapshot</span><span>{(loadBalancingSnapshot.timeMs / 1000).toFixed(1)}s simulated</span></div>
            <div className="flow-row">
              <div className="flow-node"><strong>Client</strong><small>{loadBalancingSnapshot.metrics.generated} requests</small></div>
              <span className="flow-line" aria-hidden="true" />
              <div className="flow-node flow-node-router"><strong>Router</strong><small>round robin</small></div>
            </div>
            <div className="service-list">
              {loadBalancingSnapshot.servers.map((server) => (
                <div className="service-row" key={server.config.id}>
                  <span><strong>{server.config.id.replace('service-', 'Service ')}</strong><small>{server.active.length} active · {server.queue.length} queued</small></span>
                  <strong>{completedByServer[server.config.id] ?? 0} completed</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="topic-section" aria-labelledby="topic-heading">
          <div className="section-heading-row"><h2 id="topic-heading">Topics</h2><Link href="/learn" className="text-link">View all lessons <span aria-hidden="true">↗</span></Link></div>
          <div className="topic-grid">
            {topics.map((topic) => (
              <Link key={topic.slug} href={`/learn/topic/${topic.slug}`} className={`topic-card topic-${topic.accent}`}>
                <strong>{topic.label}</strong>
                <span>{topic.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="article-section" aria-labelledby="featured-heading">
          <div className="section-heading-row"><h2 id="featured-heading">Featured lessons</h2><Link href="/learn" className="text-link">Browse the library <span aria-hidden="true">↗</span></Link></div>
          <div className="article-grid article-grid-featured">{featured.map((article) => <ArticleCard key={article.id} article={article} featured />)}</div>
        </section>
      </main>
      <footer className="site-footer"><span>{brand.name}</span><span>Learn the model. Test the tradeoff.</span><span>{getArticleCount()} lessons · {new Date().getFullYear()}</span></footer>
    </div>
  )
}
