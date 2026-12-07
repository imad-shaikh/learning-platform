import { LearnLibrary } from '@/components/learn-library'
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
          <h1>Learn the ideas behind the systems.</h1>
          <p className="page-intro-copy">Editorial lessons for building an engineering mental model, one durable concept at a time.</p>
        </section>
        <LearnLibrary articles={articles} topics={topics} />
      </main>
    </div>
  )
}
