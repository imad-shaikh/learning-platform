import type { Metadata } from 'next'
import { LearnLibrary } from '@/components/learn-library'
import { SiteHeader } from '@/components/site-header'
import { getArticleCards } from '@/lib/content'
import styles from '@/components/learn-layout.module.css'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Editorial lessons for building an engineering mental model, one durable concept at a time.',
  alternates: { canonical: sitePath('/learn/') },
}

export default function LearnPage() {
  const articles = getArticleCards()

  return (
    <div className={`page-shell ${styles.shell}`}>
      <SiteHeader active="Learn" sectionHome />
      <main>
        <section className={styles.intro}>
          <h1>Learn</h1>
          <p className="page-intro-copy">Explore computer science concepts at your own pace.</p>
        </section>
        <LearnLibrary articles={articles} />
      </main>
    </div>
  )
}
