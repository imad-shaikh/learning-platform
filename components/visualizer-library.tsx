import { ArrowUpRight } from '@/components/control-icons'
import Link from 'next/link'
import type { LearningModule } from '@/lib/modules'

export function VisualizerLibrary({ modules }: { modules: LearningModule[] }) {
  return (
    <section className="library-list" aria-labelledby="visualizer-list-title">
      <div className="section-heading-row"><h2 id="visualizer-list-title">Available visualizers</h2><span className="muted-label">{modules.length} ready to explore</span></div>
      <div className="library-module-list">{modules.filter((module) => module.simulationHref).map((module) => <article className="library-module" key={module.id}><div className="library-module-copy"><p className="module-topic">{module.topicSlugs[0]}</p><h3>{module.title}</h3><p>{module.description}</p></div><div className="library-module-actions"><Link href={module.simulationHref!} className="button button-primary">Open visualizer <ArrowUpRight /></Link><Link href={`/learn/${module.articleId}`} className="button button-secondary">Read lesson</Link></div></article>)}</div>
    </section>
  )
}
