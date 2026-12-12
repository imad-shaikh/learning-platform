import { ArrowUpRight } from '@/components/control-icons'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/article-card'
import { SiteHeader } from '@/components/site-header'
import { getArticle, getArticles } from '@/lib/content'
import { getModulesForTopic } from '@/lib/modules'
import { getTopic, topics } from '@/lib/topics'
import { sitePath } from '@/lib/site'

export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic) return {}
  return {
    title: topic.label,
    description: topic.introduction,
    alternates: { canonical: sitePath(`/learn/topic/${topic.slug}/`) },
  }
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic) notFound()

  const articles = getArticles({ topic: topic.slug })
  const startingArticle = getArticle(topic.startingArticleId)
  const modules = getModulesForTopic(topic.slug)
  const remainingArticles = articles.filter((article) => article.id !== topic.startingArticleId)

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <section className="page-intro page-intro-topic">
          <p className="topic-dot">Topic</p>
          <h1>{topic.label}</h1>
          <p className="page-intro-copy">{topic.introduction}</p>
          <ul className="concept-list" aria-label={`${topic.label} concepts`}>
            {topic.concepts.map((concept) => <li key={concept}>{concept}</li>)}
          </ul>
        </section>

        {startingArticle ? <section className="topic-starting" aria-labelledby="topic-starting-heading">
          <div className="section-heading-row">
            <div><h2 id="topic-starting-heading">Start here</h2><p className="section-supporting-copy">A useful first lesson for this subject.</p></div>
          </div>
          <div className="article-grid"><ArticleCard article={startingArticle} featured /></div>
        </section> : null}

        {modules.length > 0 ? <section className="topic-modules" aria-labelledby="topic-modules-heading">
          <div className="section-heading-row"><h2 id="topic-modules-heading">Explore further</h2><span className="muted-label">Learn · Experiment · Practice</span></div>
          <div className="module-card-list">
            {modules.map((module) => <article className="module-card" key={module.id}>
              <div><h3>{module.title}</h3><p>{module.description}</p></div>
              <div className="module-links">{module.simulationHref ? <Link href={module.simulationHref} className="text-link">{module.simulationLabel ?? 'Open simulation'} <ArrowUpRight /></Link> : null}<Link href={module.practiceHref} className="text-link">{module.practiceLabel} <ArrowUpRight /></Link></div>
            </article>)}
          </div>
        </section> : null}

        {remainingArticles.length > 0 ? <section className="article-section" aria-labelledby="topic-lessons-heading">
          <div className="section-heading-row">
            <h2 id="topic-lessons-heading">More lessons</h2>
            <span className="muted-label">{remainingArticles.length} lessons</span>
          </div>
          <div className="article-grid">{remainingArticles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        </section> : null}
      </main>
    </div>
  )
}
