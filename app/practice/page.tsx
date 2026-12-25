import type { Metadata } from 'next'
import { SiteHeader } from '@/shared/site/site-header'
import { PracticeLibrary } from '@/features/practice/practice-library'
import { publicCatalog } from '@/content/catalog'
import { cachingPracticeEnabled } from '@/features/practice/caching-practice-enabled'
import { sitePath } from '@/shared/site/site'

export const metadata: Metadata = {
  title: 'Practice',
  description: 'Retrieve engineering concepts with focused question banks connected to working systems.',
  alternates: { canonical: sitePath('/practice/') },
}

export default async function PracticePage() {
  const pilot = cachingPracticeEnabled ? await import('@/content/questions/caching-pilot') : undefined
  const modules = pilot ? publicCatalog.navigators.map((module) => module.id === 'caching'
    ? { ...module, questionIds: pilot.cachingPracticeQuestions.map(({ id }) => id) }
    : module) : publicCatalog.navigators
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" sectionHome />
      <main className="learning-library"><PracticeLibrary modules={modules} pilotModuleId={pilot ? 'caching' : undefined} /></main>
    </div>
  )
}
