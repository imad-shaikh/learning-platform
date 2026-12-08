import { PracticeModulePage } from '@/components/practice-module-page'
import { loadBalancingModule } from '@/lib/modules'

export default function LoadBalancingPracticePage() {
  return <PracticeModulePage module={loadBalancingModule} introCopy="Retrieve the ideas behind routing, capacity, and failure recovery." supportingCopy="Choose the explanation that best captures the system responsibility." />
}
