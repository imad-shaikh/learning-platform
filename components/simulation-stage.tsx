import type { ReactNode } from 'react'
import styles from './simulation-stage.module.css'

export function SimulationStage({ toolbar, children, inspector }: {
  toolbar: ReactNode
  children: ReactNode
  inspector: ReactNode
}) {
  return (
    <section className={styles.stage} aria-label="Simulation workspace">
      <div className={styles.toolbar}>{toolbar}</div>
      <div className={styles.canvas}>{children}</div>
      <section className={styles.inspector} aria-label="Execution inspector">
        <h2>Execution inspector</h2>
        {inspector}
      </section>
    </section>
  )
}

export function SimulationMetrics({ label, values }: {
  label: string
  values: [label: string, value: ReactNode][]
}) {
  return (
    <dl className={styles.metrics} aria-label={label}>
      {values.map(([name, value]) => (
        <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}

export function SimulationFlow({ label, nodes }: {
  label: string
  nodes: { title: string; detail: string; active?: boolean; className?: string }[]
}) {
  return (
    <div className={styles.flow} role="group" aria-label={label}>
      {nodes.map(({ title, detail, active, className }, index) => (
        <div key={index} className={styles.flowPart}>
          {index > 0 && <svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 8h15m-5-5 5 5-5 5" /></svg>}
          <div className={`${styles.node} ${className ?? ''}`} data-active={active || undefined}>
            <strong>{title}</strong><small>{detail}</small>
          </div>
        </div>
      ))}
    </div>
  )
}
