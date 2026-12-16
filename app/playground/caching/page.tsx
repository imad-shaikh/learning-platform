import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CachingPlayground } from '@/features/simulations/caching/playground/caching-playground'
import { visualizerData } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'

const module = publicCatalog.module('caching')

export function generateMetadata(): Metadata {
  return module ? {
    title: 'Caching simulation',
    description: 'Experiment with cache hits, misses, capacity, and LRU eviction in a deterministic cache model.',
    alternates: { canonical: sitePath('/playground/caching/') },
  } : {}
}

export default function CachingPlaygroundPage() {
  if (!module?.simulationHref) notFound()
  return <CachingPlayground {...visualizerData(module, publicCatalog.visualizers)} />
}
