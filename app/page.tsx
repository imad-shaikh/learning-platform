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

export default function HomePage() {
  const featured = getArticles({ limit: 3 })

  return (
    <div className="page-shell">
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">{brand.eyebrow}</p>
            <h1>Understand how technology actually works.</h1>
            <p className="hero-lede">{brand.description}</p>
            <div className="hero-actions">
              <Link href="/learn" className="button button-primary">Start learning <span aria-hidden="true">↗</span></Link>
              <Link href="/playground" className="button button-secondary">Open the playground</Link>
            </div>
            <div className="hero-proof"><span>{getArticleCount()} lessons</span><span>·</span><span>Load balancing module live</span></div>
          </div>
          <div className="hero-system" aria-label="Load balancing simulation snapshot">
            <div className="system-caption"><span className="eyebrow">Live model</span><span>{(loadBalancingSnapshot.timeMs / 1000).toFixed(1)}s simulated</span></div>
            <div className="flow-row">
              <div className="flow-node"><strong>Client</strong><small>{loadBalancingSnapshot.metrics.generated} requests</small></div>
              <span className="flow-line" aria-hidden="true" />
              <div className="flow-node flow-node-router"><strong>Router</strong><small>round robin</small></div>
            </div>
            <div className="service-list">
              {loadBalancingSnapshot.servers.map((server) => (
                <div className="service-row" key={server.config.id}>
                  <span><strong>{server.config.id.replace('service-', 'Service ')}</strong><small>{server.active.length} active · {server.queue.length} queued</small></span>
                  <span className="service-meter" aria-hidden="true"><span style={{ width: `${Math.round((loadBalancingSnapshot.metrics.utilizationByServer[server.config.id] ?? 0) * 100)}%` }} /></span>
                  <strong>{loadBalancingSnapshot.metrics.completed} done</strong>
                </div>
              ))}
            </div>
            <div className="system-footer"><span>Capacity stays visible.</span><Link href="/playground">Run the model <span aria-hidden="true">↗</span></Link></div>
          </div>
        </section>

        <section className="loop-section" aria-labelledby="loop-heading">
          <div className="section-heading-row">
            <div><p className="eyebrow">The product loop</p><h2 id="loop-heading">Move from knowing to doing.</h2></div>
            <span className="muted-label">Learn → Experiment → Practice</span>
          </div>
          <div className="loop-grid">
            {brand.loop.map((step, index) => (
              <div key={step.label} className="loop-step">
                <span className="step-number">0{index + 1}</span>
                <h3>{step.label}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="topic-section" aria-labelledby="topic-heading">
          <div className="section-heading-row"><div><p className="eyebrow">Find your edge</p><h2 id="topic-heading">Explore by topic.</h2></div><Link href="/learn" className="text-link">View all lessons <span aria-hidden="true">↗</span></Link></div>
          <div className="topic-grid">
            {topics.map((topic, index) => (
              <Link key={topic.slug} href={`/learn/topic/${topic.slug}`} className={`topic-card topic-${topic.accent}`}>
                <span className="topic-card-kicker">0{index + 1}</span>
                <strong>{topic.label}</strong>
                <span>{topic.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="article-section" aria-labelledby="featured-heading">
          <div className="section-heading-row"><div><p className="eyebrow">From the library</p><h2 id="featured-heading">Start with a strong mental model.</h2></div><Link href="/learn" className="text-link">Browse the library <span aria-hidden="true">↗</span></Link></div>
          <div className="article-grid article-grid-featured">{featured.map((article) => <ArticleCard key={article.id} article={article} featured />)}</div>
        </section>
      </main>
      <footer className="site-footer"><span>{brand.name}</span><span>Learn the model. Test the tradeoff.</span><span>{getArticleCount()} lessons · {new Date().getFullYear()}</span></footer>
    </div>
  )
}
