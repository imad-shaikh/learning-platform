'use client'

import { useId, useState, type ReactNode } from 'react'
import styles from './caching-playground.module.css'

export function ExperimentInfo({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return <span className={styles.info} onBlur={() => setOpen(false)} onKeyDown={(event) => {
    if (event.key === 'Escape') setOpen(false)
  }}>
    <button type="button" aria-label={label} aria-expanded={open} aria-describedby={id} onClick={() => setOpen(!open)}>ⓘ</button>
    <span id={id} role="tooltip" hidden={!open}>{children}</span>
  </span>
}
