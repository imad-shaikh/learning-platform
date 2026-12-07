import Link from 'next/link'
import type { LearningModule } from '@/lib/modules'

export function PracticeLibrary({ modules }: { modules: LearningModule[] }) {
  return (
    <section className="library-list" aria-labelledby="practice-list-title">
      <div className="section-heading-row"><h2 id="practice-list-title">Question banks</h2><span className="muted-label">{modules.length} ready to review</span></div>
      <div className="library-module-list">{modules.map((module) => <article className="library-module" key={module.id}><div className="library-module-copy"><p className="module-topic">{module.topicSlugs[0]}</p><h3>{module.title}</h3><p>{module.reviewCount} questions with explanations, linked to the lesson and visualizer.</p></div><div className="library-module-actions"><Link href={module.practiceHref} className="button button-primary">Start review <span aria-hidden="true">↗</span></Link><Link href={`/learn/${module.articleId}`} className="button button-secondary">Read lesson</Link></div></article>)}</div>
    </section>
  )
}
