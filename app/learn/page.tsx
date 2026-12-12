import type { Metadata } from 'next'
import { LearnLibrary } from '@/components/learn-library'
import { SiteHeader } from '@/components/site-header'
import { getArticles } from '@/lib/content'
import { topics } from '@/lib/topics'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Editorial lessons for building an engineering mental model, one durable concept at a time.',
  alternates: { canonical: sitePath('/learn/') },
}

export default function LearnPage() {
  const articles = getArticles()

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" sectionHome />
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
