import { practiceReferences } from '@/components/practice-references.server'
import { PracticeWorkspace } from '@/components/practice-workspace'
import type { LearningModule } from '@/lib/modules'

export function PracticeModulePage({ module, introCopy, supportingCopy }: {
  module: LearningModule
  introCopy: string
  supportingCopy: string
}) {
  return <PracticeWorkspace module={module} introCopy={introCopy} supportingCopy={supportingCopy} references={practiceReferences(module)} />
}
