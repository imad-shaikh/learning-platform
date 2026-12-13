import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { PracticeLibrary } from '@/components/practice-library'
import { learningModules, summarizeModule } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Practice',
  description: 'Retrieve engineering concepts with focused question banks connected to working systems.',
  alternates: { canonical: sitePath('/practice/') },
}

export default function PracticePage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" sectionHome />
      <main className="learning-library"><PracticeLibrary modules={learningModules.map(summarizeModule)} /></main>
    </div>
  )
}
