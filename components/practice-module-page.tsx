import { practiceReferences } from '@/components/practice-references.server'
import { ReviewQuiz } from '@/components/review-quiz'
import { ModuleContextNav } from '@/components/module-context-nav'
import { ModuleContentNavigator } from '@/components/module-content-navigator'
import { SiteHeader } from '@/components/site-header'
import { learningModules, type LearningModule } from '@/lib/modules'

export function PracticeModulePage({ module, introCopy, supportingCopy }: { module: LearningModule; introCopy: string; supportingCopy: string }) {
  return <div className="page-shell"><SiteHeader active="Practice" /><main className="app-page"><div className="app-shell app-shell-with-navigator practice-shell"><ModuleContentNavigator modules={learningModules} currentModuleId={module.id} kind="practice" /><div className="practice-main-column"><div className="practice-page-intro"><h1>{module.title} review.</h1><p>{introCopy}</p></div><ModuleContextNav module={module} current="Practice" /><ReviewQuiz module={module} supportingCopy={supportingCopy} references={practiceReferences(module)} /></div></div></main></div>
}
