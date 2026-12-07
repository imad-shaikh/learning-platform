import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { SiteHeader } from '@/components/site-header'
import { getArticles } from '@/lib/content'
import { topics } from '@/lib/topics'

export default function LearnPage() {
  const articles = getArticles()

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <section className="page-intro">
          <p className="eyebrow">The library</p>
          <h1>Learn the ideas behind the systems.</h1>
          <p className="page-intro-copy">Editorial lessons for building an engineering mental model, one durable concept at a time.</p>
        </section>

        <section className="topic-strip" aria-labelledby="topics-heading">
          <div className="section-heading-row">
            <div><p className="eyebrow">Browse by topic</p><h2 id="topics-heading">Choose a starting point.</h2></div>
            <span className="muted-label">{articles.length} lessons</span>
          </div>
          <div className="topic-grid topic-grid-compact">
            {topics.map((topic) => (
              <Link key={topic.slug} href={`/learn/topic/${topic.slug}`} className={`topic-card topic-${topic.accent}`}>
                <span className="topic-card-kicker">Topic</span>
                <strong>{topic.label}</strong>
                <span>{topic.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="article-section" aria-labelledby="all-lessons-heading">
          <div className="section-heading-row">
            <div><p className="eyebrow">Editorial lessons</p><h2 id="all-lessons-heading">The latest thinking.</h2></div>
            <span className="muted-label">Sorted by publication date</span>
          </div>
          <div className="article-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        </section>
      </main>
    </div>
  )
}
