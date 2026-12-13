import { practiceReferences } from '@/components/practice-references.server'
import { PracticeWorkspace } from '@/components/practice-workspace'
import { summarizeModule, type LearningModule } from '@/lib/modules'
import { publicCatalog } from '@/lib/publication'

export function PracticeModulePage({ module }: { module: LearningModule }) {
  return <PracticeWorkspace module={summarizeModule(module)} navigatorModules={publicCatalog.navigators}
    questions={module.questions} references={practiceReferences(module)} />
}
