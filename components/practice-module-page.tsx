import { practiceReferences } from '@/components/practice-references.server'
import { PracticeWorkspace } from '@/components/practice-workspace'
import type { LearningModule } from '@/lib/modules'

export function PracticeModulePage({ module }: { module: LearningModule }) {
  return <PracticeWorkspace module={module} references={practiceReferences(module)} />
}
