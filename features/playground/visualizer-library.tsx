import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from '@/components/control-icons'
import type { LearningModuleLink } from '@/content/modules'
import { getTopic } from '@/content/topics'
import styles from './visualizer-library.module.css'

const diagrams: Partial<Record<string, ReactNode>> = {
  'binary-search-trees': (
    <>
      <path d="M240 48 138 100 78 160M138 100l60 60M240 48l102 52-60 60m60-60 60 60" />
      {[
        [50, 240, 48], [30, 138, 100], [70, 342, 100],
        [20, 78, 160], [40, 198, 160], [60, 282, 160], [80, 402, 160],
      ].map(([value, x, y]) => (
        <g key={value}>
          <circle cx={x} cy={y} r="17" />
          <text x={x} y={y + 1}>{value}</text>
        </g>
      ))}
    </>
  ),
  caching: (
    <>
      <path className={styles.flow} d="M139 105h40m122 0h40m-169-6 7 6-7 6m162-12 7 6-7 6" />
      <rect x="35" y="74" width="104" height="62" rx="4" />
      <rect className={styles.accentBox} x="179" y="60" width="122" height="90" rx="4" />
      <rect x="341" y="74" width="104" height="62" rx="4" />
      <text x="87" y="106">Client</text>
      <text className={styles.accentText} x="240" y="96">Cache</text>
      <text className={styles.mutedText} x="240" y="119">LRU</text>
      <text x="393" y="106">DB</text>
    </>
  ),
  'load-balancing': (
    <>
      <path className={styles.flow} d="M113 105h36m-7-6 7 6-7 6m135-6h36v-55h31m-31 55h31m-31 0v55h31" />
      <rect x="29" y="80" width="84" height="50" rx="4" />
      <rect className={styles.accentBox} x="149" y="70" width="128" height="70" rx="4" />
      <rect x="344" y="30" width="106" height="40" rx="4" />
      <rect x="344" y="85" width="106" height="40" rx="4" />
      <rect x="344" y="140" width="106" height="40" rx="4" />
      <text x="71" y="106">Client</text>
      <text className={styles.accentText} x="213" y="98">Load</text>
      <text className={styles.accentText} x="213" y="118">balancer</text>
      <text x="397" y="51">Server 1</text>
      <text x="397" y="106">Server 2</text>
      <text x="397" y="161">Server 3</text>
    </>
  ),
}

export function VisualizerLibrary({ modules }: { modules: LearningModuleLink[] }) {
  const visualizers = modules.flatMap((module) => module.simulationHref ? [{ ...module, simulationHref: module.simulationHref }] : [])

  return (
    <section className="library-list" aria-labelledby="visualizer-list-title">
      <div className="section-heading-row">
        <h2 id="visualizer-list-title">Available visualizers</h2>
        <span className="muted-label">{visualizers.length} ready to explore</span>
      </div>
      <div className={styles.grid}>
        {visualizers.map((module) => (
          <article className={styles.tile} key={module.id}>
            <Link className={styles.open} href={module.simulationHref} prefetch={false} aria-label={`Open visualizer: ${module.title}`}>
              {diagrams[module.id] && (
                <div className={styles.preview}>
                  <svg viewBox="0 0 480 210" aria-hidden="true">
                    {diagrams[module.id]}
                  </svg>
                </div>
              )}
              <div className={styles.description}>
                <p className={styles.topic}>{getTopic(module.topicSlugs[0])?.label}</p>
                <h3>{module.title} <ArrowUpRight /></h3>
                <p>{module.description}</p>
              </div>
            </Link>
            <Link href={`/learn/${module.articleId}`} prefetch={false} className={`text-link ${styles.lesson}`} aria-label={`Read lesson: ${module.title}`}>Read lesson</Link>
          </article>
        ))}
      </div>
    </section>
  )
}
