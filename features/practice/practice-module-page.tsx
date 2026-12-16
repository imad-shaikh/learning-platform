import type { PracticeReferences } from '@/features/practice/practice-reference'
import { PracticeWorkspace } from '@/features/practice/practice-workspace'
import { summarizeModule, type LearningModule } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'

export function PracticeModulePage({ module, references }: { module: LearningModule; references: PracticeReferences }) {
  return <PracticeWorkspace module={summarizeModule(module)} navigatorModules={publicCatalog.navigators}
    questions={module.questions} references={references} />
}
