import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LoadBalancingPlayground } from '@/features/simulations/load-balancing/playground/load-balancing-playground'
import { visualizerData } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'

const module = publicCatalog.module('load-balancing')

export function generateMetadata(): Metadata {
  return module ? {
    title: 'Load balancing simulation',
    description: 'Experiment with routing, capacity, queues, failures, and recovery in a deterministic load-balancing model.',
    alternates: { canonical: sitePath('/playground/load-balancing/') },
  } : {}
}

export default function LoadBalancingPlaygroundPage() {
  if (!module?.simulationHref) notFound()
  return <LoadBalancingPlayground {...visualizerData(module, publicCatalog.visualizers)} />
}
