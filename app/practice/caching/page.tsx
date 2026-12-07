import type { Metadata } from 'next'
import { PracticeModulePage } from '@/components/practice-module-page'
import { cachingModule } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Caching review',
  description: 'Review cache hits, misses, capacity, and eviction tradeoffs with focused questions.',
  alternates: { canonical: sitePath('/practice/caching/') },
}

export default function CachingPracticePage() {
  return <PracticeModulePage module={cachingModule} introCopy="Retrieve cache hits, misses, capacity, and eviction tradeoffs." supportingCopy="Choose the explanation that best captures the tradeoff." />
}
