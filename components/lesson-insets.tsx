import type { ReactNode } from 'react'
import styles from './learn-layout.module.css'

export function LessonActivity({ children }: { children?: ReactNode }) {
  return <div className={styles.activity}>{children}</div>
}

export function LessonWorkedExample({ number, title, children }: { number: string; title: string; children?: ReactNode }) {
  return <div className={styles.workedExample}>
    <p className={styles.exampleTitle}><span>Example {number}</span><strong>{title}</strong></p>
    {children}
  </div>
}

export function LessonSolution({ children }: { children?: ReactNode }) {
  return <div className={styles.solution}><p className={styles.solutionTitle}>Solution</p>{children}</div>
}
