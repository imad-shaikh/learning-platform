import { SiteHeader } from '@/components/site-header'
import { VisualizerLibrary } from '@/components/visualizer-library'
import { learningModules } from '@/lib/modules'

export default function PlaygroundPage() {
  return <div className="page-shell"><SiteHeader active="Playground" /><main><section className="page-intro library-intro"><h1>Explore systems in motion.</h1><p className="page-intro-copy">Run small, deterministic experiments to build intuition about the tradeoffs inside real systems.</p></section><VisualizerLibrary modules={learningModules} /></main></div>
}
