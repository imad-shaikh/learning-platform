import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { LoadBalancingHeroDemo } from '@/components/load-balancing-hero-demo'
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
            <h1>Understand how technology actually works.</h1>
            <p className="hero-lede">{brand.description}</p>
            <div className="hero-actions">
              <Link href="/learn" className="button button-primary">Start learning <span aria-hidden="true">↗</span></Link>
              <Link href="/playground" className="text-link">Open the playground <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <LoadBalancingHeroDemo />
        </section>

        <section className="topic-section" aria-labelledby="topic-heading">
          <div className="section-heading-row"><h2 id="topic-heading">Topics</h2><Link href="/learn" className="text-link">View all lessons <span aria-hidden="true">↗</span></Link></div>
          <div className="topic-grid">
            {topics.map((topic) => (
              <Link key={topic.slug} href={`/learn/topic/${topic.slug}`} className="topic-card">
                <strong>{topic.label}</strong>
                <span>{topic.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="article-section" aria-labelledby="featured-heading">
          <div className="section-heading-row"><h2 id="featured-heading">Featured lessons</h2></div>
          <div className="article-grid article-grid-featured">{featured.map((article) => <ArticleCard key={article.id} article={article} featured />)}</div>
        </section>
      </main>
      <footer className="site-footer"><span>{brand.name}</span><span>Learn the model. Test the tradeoff.</span><span>{getArticleCount()} lessons · {new Date().getFullYear()}</span></footer>
    </div>
  )
}
