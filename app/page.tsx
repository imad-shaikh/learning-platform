import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { SiteHeader } from '@/components/site-header'
import { brand } from '@/lib/brand'
import { getArticles, getArticleCount } from '@/lib/content'
import { topics } from '@/lib/topics'

export default function HomePage() {
  const featured = getArticles({ limit: 3 })

  return (
    <div className="page-shell">
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">{brand.eyebrow}</p>
            <h1>Learn the system. Experiment with it. Practice until it sticks.</h1>
            <p className="hero-lede">{brand.description}</p>
            <div className="hero-actions">
              <Link href="/learn" className="button button-primary">Start learning <span aria-hidden="true">↗</span></Link>
              <Link href="/playground" className="button button-secondary">Open the playground</Link>
            </div>
            <div className="hero-proof"><span>{getArticleCount()} lessons</span><span>·</span><span>Static-first</span><span>·</span><span>Built for curiosity</span></div>
          </div>
          <div className="hero-orbit" aria-label="Learn, experiment, practice loop">
            <div className="orbit-ring orbit-ring-outer" />
            <div className="orbit-ring orbit-ring-inner" />
            <div className="orbit-center"><span>SF</span><small>the loop</small></div>
            <span className="orbit-label orbit-label-top">Learn</span>
            <span className="orbit-label orbit-label-right">Experiment</span>
            <span className="orbit-label orbit-label-bottom">Practice</span>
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
      <footer className="site-footer"><span>{brand.name}</span><span>Learn clearly. Build deliberately.</span><span>Early foundation · {new Date().getFullYear()}</span></footer>
    </div>
  )
}
