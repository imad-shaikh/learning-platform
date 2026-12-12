'use client'

import { useEffect, useRef } from 'react'
import type { ArticleHeading } from '@/lib/content'
import styles from './learn-layout.module.css'

export function ArticleToc({ headings }: { headings: ArticleHeading[] }) {
  const disclosure = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (!disclosure.current) return
    const details = disclosure.current
    const desktop = window.matchMedia('(min-width: 1051px)')
    function matchViewport() { details.open = desktop.matches }
    matchViewport()
    desktop.addEventListener('change', matchViewport)
    return () => desktop.removeEventListener('change', matchViewport)
  }, [headings.length])

  if (headings.length < 4) return null

  return (
    <details className={`article-toc ${styles.contents}`} ref={disclosure}>
      <summary>On this page</summary>
      <nav aria-label="Table of contents">
        <ol>
          {headings.map(({ id, title, level }) => (
            <li key={id} className={level === 3 ? 'article-toc-subheading' : undefined}><a href={`#${id}`}>{title}</a></li>
          ))}
        </ol>
      </nav>
    </details>
  )
}
