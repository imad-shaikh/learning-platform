import type { Metadata } from 'next'
import { CachingPlayground } from '@/components/caching-playground'
import { cachingModule, learningModules, summarizeModule, visualizerData } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Caching simulation',
  description: 'Experiment with cache hits, misses, capacity, and LRU eviction in a deterministic cache model.',
  alternates: { canonical: sitePath('/playground/caching/') },
}

export default function CachingPlaygroundPage() {
  return <CachingPlayground {...visualizerData(cachingModule, learningModules.map(summarizeModule))} />
}
