import type { Metadata } from 'next'
import { SiteHeader } from '@/shared/site/site-header'
import { PracticeLibrary } from '@/features/practice/practice-library'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'

export const metadata: Metadata = {
  title: 'Practice',
  description: 'Retrieve engineering concepts with focused question banks connected to working systems.',
  alternates: { canonical: sitePath('/practice/') },
}

export default function PracticePage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" sectionHome />
      <main className="learning-library"><PracticeLibrary modules={publicCatalog.navigators} /></main>
    </div>
  )
}
