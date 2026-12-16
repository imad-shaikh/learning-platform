'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import styles from './caching-playground.module.css'

export function ExperimentInfo({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = pinned || (!dismissed && (hovered || focused))

  useEffect(() => {
    if (!open) return
    function dismiss() {
      setPinned(false)
      setDismissed(true)
    }
    function outside(event: MouseEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) dismiss()
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss()
    }
    document.addEventListener('click', outside, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', outside, true)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <span ref={root} className={styles.info}
    onPointerEnter={(event) => { if (event.pointerType !== 'touch') { setHovered(true); setDismissed(false) } }}
    onPointerLeave={() => setHovered(false)}>
    <button type="button" aria-label={label} aria-expanded={open} aria-describedby={id}
      onFocus={() => { setFocused(true); setDismissed(false) }} onBlur={() => setFocused(false)}
      onClick={() => { setPinned(!pinned); setDismissed(pinned) }}>
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="10" cy="10" r="8" /><path d="M10 9v5m0-8h.01" strokeLinecap="round" />
      </svg>
    </button>
    <span id={id} role="tooltip" hidden={!open}>{children}</span>
  </span>
}
