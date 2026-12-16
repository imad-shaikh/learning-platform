import type { PracticeReferences } from '@/components/practice-reference'
import { PracticeWorkspace } from '@/components/practice-workspace'
import { summarizeModule, type LearningModule } from '@/lib/modules'
import { publicCatalog } from '@/lib/publication'

export function PracticeModulePage({ module, references }: { module: LearningModule; references: PracticeReferences }) {
  return <PracticeWorkspace module={summarizeModule(module)} navigatorModules={publicCatalog.navigators}
    questions={module.questions} references={references} />
}
