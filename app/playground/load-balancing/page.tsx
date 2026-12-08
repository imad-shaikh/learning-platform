import type { Metadata } from 'next'
import { LoadBalancingPlayground } from '@/components/load-balancing-playground'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Load balancing simulation',
  description: 'Experiment with routing, capacity, queues, failures, and recovery in a deterministic load-balancing model.',
  alternates: { canonical: sitePath('/playground/load-balancing/') },
}

export default function LoadBalancingPlaygroundPage() {
  return <LoadBalancingPlayground />
}
