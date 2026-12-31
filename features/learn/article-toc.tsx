'use client'

import { useEffect, useState, type KeyboardEventHandler } from 'react'
import type { ArticleHeading } from '@/content/lessons'
import styles from './learn-layout.module.css'

export function ArticleToc({ headings, panelId, open, close, onKeyDown }: {
  headings: ArticleHeading[]
  panelId: string
  open: boolean
  close: () => void
  onKeyDown: KeyboardEventHandler<HTMLElement>
}) {
  const [active, setActive] = useState(headings[0]?.id)

  useEffect(() => {
    const sections = headings.flatMap(({ id }) => {
      const element = document.getElementById(id)
      return element ? [element] : []
    })
    if (!sections.length) return
    const chrome = document.querySelector('[data-learning-header]')
    const controls = document.querySelector('[data-lesson-rail-controls]')
    let frame = 0

    function update() {
      frame = 0
      const chromeBottom = chrome?.getBoundingClientRect().bottom ?? 0
      const controlsBottom = controls?.getClientRects().length ? controls.getBoundingClientRect().bottom : 0
      const line = Math.max(chromeBottom + 38, controlsBottom + 18)
      let current = sections[0].id
      for (const section of sections) {
        if (section.getBoundingClientRect().top > line) break
        current = section.id
      }
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
        const target = sections.find(({ id }) => `#${id}` === window.location.hash)
        current = target && target.getBoundingClientRect().top >= line - 38 ? target.id : sections.at(-1)!.id
      }
      setActive(current)
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(document.documentElement)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    window.addEventListener('hashchange', scheduleUpdate)
    scheduleUpdate()
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('hashchange', scheduleUpdate)
    }
  }, [headings])

  if (!headings.length) return null
  return (
    <aside id={panelId} className={`article-toc ${styles.contents}`} data-expanded={open} onKeyDown={onKeyDown}>
      <nav aria-label="Table of contents">
        {headings.map(({ id, title, level }) => (
          <a key={id} data-level={level} href={`#${id}`} aria-current={id === active ? 'location' : undefined} onClick={close}>{title}</a>
        ))}
      </nav>
    </aside>
  )
}
