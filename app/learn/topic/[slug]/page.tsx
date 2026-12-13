import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LearnLibrary } from '@/components/learn-library'
import styles from '@/components/learn-layout.module.css'
import { SiteHeader } from '@/components/site-header'
import { getArticleCards, getCurriculum } from '@/lib/content'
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

  const articles = getArticleCards()
  const modules = getModulesForTopic(topic.slug)

  return (
    <div className={`page-shell ${styles.shell}`}>
      <SiteHeader active="Learn" />
      <main>
        <LearnLibrary articles={articles} curriculum={getCurriculum()} topic={topic}>
        {modules.length > 0 ? <section className="topic-modules" aria-labelledby="topic-modules-heading">
          <div className="section-heading-row"><h2 id="topic-modules-heading">Explore further</h2></div>
          <div className="module-card-list">
            {modules.map((module) => <article className="module-card" key={module.id}>
              <div><h3>{module.title}</h3><p>{module.description}</p></div>
              <div className="module-links">{module.simulationHref ? <Link href={module.simulationHref} className="text-link">{module.simulationLabel ?? 'Open simulation'}</Link> : null}<Link href={module.practiceHref} className="text-link">{module.practiceLabel}</Link></div>
            </article>)}
          </div>
        </section> : null}

        </LearnLibrary>
      </main>
    </div>
  )
}
