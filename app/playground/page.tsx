import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { VisualizerLibrary } from '@/components/visualizer-library'
import { learningModules, summarizeModule } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Playground',
  description: 'Run small, deterministic experiments to build intuition about real systems.',
  alternates: { canonical: sitePath('/playground/') },
}

export default function PlaygroundPage() {
  return <div className="page-shell"><SiteHeader active="Playground" sectionHome /><main className="learning-library"><section className="page-intro library-intro"><h1>Explore systems in motion.</h1><p className="page-intro-copy">Run small, deterministic experiments to build intuition about the tradeoffs inside real systems.</p></section><VisualizerLibrary modules={learningModules.map(summarizeModule)} /></main></div>
}
