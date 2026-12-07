import Link from 'next/link'
import { ReviewQuiz } from '@/components/review-quiz'
import { SiteHeader } from '@/components/site-header'
import type { LearningModule } from '@/lib/modules'

export function PracticeModulePage({ module, introCopy, supportingCopy }: { module: LearningModule; introCopy: string; supportingCopy: string }) {
  return <div className="page-shell"><SiteHeader active="Practice" /><main className="app-page"><div className="app-shell practice-shell"><aside className="app-sidebar practice-sidebar"><h1>{module.title} review.</h1><p>{introCopy}</p><Link href="/practice" className="text-link">All question banks ↗</Link></aside><ReviewQuiz module={module} supportingCopy={supportingCopy} /></div></main></div>
}
