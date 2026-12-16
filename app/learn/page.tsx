import type { Metadata } from 'next'
import { LearnLibrary } from '@/features/learn/learn-library'
import { SiteHeader } from '@/shared/site/site-header'
import { publicCatalog } from '@/content/catalog'
import styles from '@/features/learn/learn-layout.module.css'
import { sitePath } from '@/shared/site/site'

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Editorial lessons for building an engineering mental model, one durable concept at a time.',
  alternates: { canonical: sitePath('/learn/') },
}

export default function LearnPage() {

  return (
    <div className={`page-shell ${styles.shell}`}>
      <SiteHeader active="Learn" sectionHome />
      <main>
        <LearnLibrary articles={publicCatalog.cards} curriculum={publicCatalog.curriculum} />
      </main>
    </div>
  )
}
