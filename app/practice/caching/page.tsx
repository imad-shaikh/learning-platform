import { PracticeModulePage } from '@/components/practice-module-page'
import { cachingModule } from '@/lib/modules'

export default function CachingPracticePage() {
  return <PracticeModulePage module={cachingModule} introCopy="Retrieve cache hits, misses, capacity, and eviction tradeoffs." supportingCopy="Choose the explanation that best captures the tradeoff." />
}
