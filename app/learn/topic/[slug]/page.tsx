import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/article-card'
import { SiteHeader } from '@/components/site-header'
import { getArticles } from '@/lib/content'
import { getTopic, topics } from '@/lib/topics'

export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }))
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic) notFound()

  const articles = getArticles({ topic: topic.slug })

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <section className="page-intro page-intro-topic">
          <p className={`topic-dot topic-${topic.accent}`}>Topic collection</p>
          <h1>{topic.label}</h1>
          <p className="page-intro-copy">{topic.description}</p>
        </section>
        <section className="article-section" aria-labelledby="topic-lessons-heading">
          <div className="section-heading-row">
            <div><p className="eyebrow">{topic.label}</p><h2 id="topic-lessons-heading">Lessons to explore.</h2></div>
            <span className="muted-label">{articles.length} lessons</span>
          </div>
          <div className="article-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        </section>
      </main>
    </div>
  )
}
