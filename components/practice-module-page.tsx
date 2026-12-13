import { practiceReferences } from '@/components/practice-references.server'
import { PracticeWorkspace } from '@/components/practice-workspace'
import { learningModules, summarizeModule, type LearningModule } from '@/lib/modules'

export function PracticeModulePage({ module }: { module: LearningModule }) {
  return <PracticeWorkspace module={summarizeModule(module)} navigatorModules={learningModules.map(summarizeModule)}
    questions={module.questions} references={practiceReferences(module)} />
}
