import type { Metadata } from 'next'
import { PracticeModulePage } from '@/components/practice-module-page'
import { loadBalancingModule } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Load balancing review',
  description: 'Review routing, capacity, queues, and failure recovery with focused questions.',
  alternates: { canonical: sitePath('/practice/load-balancing/') },
}

export default function LoadBalancingPracticePage() {
  return <PracticeModulePage module={loadBalancingModule} introCopy="Retrieve the ideas behind routing, capacity, and failure recovery." supportingCopy="Choose the explanation that best captures the system responsibility." />
}
