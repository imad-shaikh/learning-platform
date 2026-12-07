import { SiteHeader } from '@/components/site-header'
import { PracticeLibrary } from '@/components/practice-library'
import { learningModules } from '@/lib/modules'

export default function PracticePage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" />
      <main><section className="page-intro library-intro"><h1>Practice what you understand.</h1><p className="page-intro-copy">Choose a question bank, retrieve the idea, and connect it back to a working system.</p></section><PracticeLibrary modules={learningModules} /></main>
    </div>
  )
}
