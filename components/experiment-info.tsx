'use client'

import { useId, useState, type ReactNode } from 'react'
import styles from './caching-playground.module.css'

export function ExperimentInfo({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return <span className={styles.info} onBlur={() => setOpen(false)} onKeyDown={(event) => {
    if (event.key === 'Escape') setOpen(false)
  }}>
    <button type="button" aria-label={label} aria-expanded={open} aria-describedby={id} onClick={() => setOpen(!open)}><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="10" cy="10" r="8" /><path d="M10 9v5m0-8h.01" strokeLinecap="round" />
    </svg></button>
    <span id={id} role="tooltip" hidden={!open}>{children}</span>
  </span>
}
