'use client'

import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import type { ArticleMeta } from '@/lib/content'
import { getTopic, topics, type TopicSlug } from '@/lib/topics'
import styles from './learn-layout.module.css'

type LessonLink = Pick<ArticleMeta, 'id' | 'title' | 'topics'>
const folderKey = 'stkwise:learn-folders'
const browseKey = 'stkwise:learn-browse'
const defaultFolders: TopicSlug[] = ['data-structures-algorithms']

export function learnBrowseHref(topic?: TopicSlug, query = '') {
  const path = topic ? `/learn/topic/${topic}` : '/learn'
  return query ? `${path}/?${new URLSearchParams({ q: query })}` : path
}

export function rememberLearnBrowse(topic: TopicSlug | undefined, query: string) {
  try {
    sessionStorage.setItem(browseKey, JSON.stringify({ topic, query }))
  } catch {}
}

function readBrowse() {
  try {
    const state = JSON.parse(sessionStorage.getItem(browseKey) ?? 'null')
    return {
      topic: typeof state?.topic === 'string' ? getTopic(state.topic)?.slug : undefined,
      query: typeof state?.query === 'string' ? state.query : '',
    }
  } catch {
    return { topic: undefined, query: '' }
  }
}

function readFolders(): TopicSlug[] {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(folderKey) ?? 'null')
    if (Array.isArray(stored)) return topics.filter(({ slug }) => stored.includes(slug)).map(({ slug }) => slug)
  } catch {}
  return defaultFolders
}

function ExplorerIcon({ type }: { type: 'folder' | 'file' | 'chevron' }) {
  const path = {
    folder: 'M2 6h6l2 2h8v9H2z',
    file: 'M5 2h7l4 4v12H5zM12 2v5h4M8 11h5M8 14h5',
    chevron: 'm8 5 5 5-5 5',
  }[type]
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d={path} /></svg>
}

export function TopicExplorer({
  lessons, selectedTopic, currentLesson,
}: {
  lessons: LessonLink[]
  selectedTopic?: TopicSlug
  currentLesson?: LessonLink
}) {
  const id = useId()
  const [open, setOpen] = useState<TopicSlug[]>(defaultFolders)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [browse, setBrowse] = useState<{ topic?: TopicSlug; query: string }>({ query: '' })
  const topic = currentLesson
    ? currentLesson.topics.find((slug) => slug === browse.topic) ?? currentLesson.topics[0]
    : selectedTopic

  useEffect(() => {
    const saved = readBrowse()
    const currentTopic = currentLesson
      ? currentLesson.topics.find((slug) => slug === saved.topic) ?? currentLesson.topics[0]
      : selectedTopic
    setBrowse(saved)
    setMobileOpen(false)
    const folders = readFolders()
    setOpen(currentTopic && !folders.includes(currentTopic) ? [...folders, currentTopic] : folders)
  }, [currentLesson, selectedTopic])

  function toggleFolder(slug: TopicSlug) {
    const next = open.includes(slug) ? open.filter((item) => item !== slug) : [...open, slug]
    setOpen(next)
    try { sessionStorage.setItem(folderKey, JSON.stringify(next)) } catch {}
  }

  const currentOverview = !topic && !currentLesson

  return (
    <aside className={styles.explorer}>
      <button type="button" className={styles.mobileToggle} aria-expanded={mobileOpen} aria-controls={id} onClick={() => setMobileOpen(!mobileOpen)}>
        <ExplorerIcon type="chevron" /> Browse topics
      </button>
      <div className={styles.explorerPanel} id={id} data-mobile-open={mobileOpen}>
        <nav aria-label="Lesson topics">
          <p className={styles.explorerTitle}>Topics</p>
          {currentLesson && browse.query.trim() ? <Link className={styles.backToResults} href={learnBrowseHref(browse.topic, browse.query)}>Back to search results</Link> : null}
          <Link href="/learn" className={styles.allLessons} aria-current={currentOverview ? 'page' : undefined}>
            <ExplorerIcon type="folder" /><span>All lessons</span><small>{lessons.length}</small>
          </Link>
          <ul className={styles.folders}>
            {topics.map(({ slug, label }) => {
              const items = lessons.filter((lesson) => lesson.topics.includes(slug))
              const expanded = open.includes(slug)
              const folderId = `${id}-${slug}`
              return (
                <li key={slug}>
                  <div className={styles.folderRow} data-selected={topic === slug}>
                    <button type="button" aria-label={`${expanded ? 'Collapse' : 'Expand'} ${label} lessons`} aria-expanded={expanded} aria-controls={folderId} onClick={() => toggleFolder(slug)} disabled={!items.length}>
                      <ExplorerIcon type="chevron" />
                    </button>
                    <Link href={learnBrowseHref(slug)} aria-current={topic === slug ? (currentLesson ? 'location' : 'page') : undefined}>
                      <ExplorerIcon type="folder" /><span>{label}</span><small>{items.length}</small>
                    </Link>
                  </div>
                  <ul id={folderId} className={styles.files} hidden={!expanded}>
                    {expanded && items.map((item) => (
                      <li key={item.id}>
                        <Link href={`/learn/${item.id}`} aria-current={currentLesson?.id === item.id && topic === slug ? 'page' : undefined}
                          onNavigate={() => {
                            const { query } = readBrowse()
                            rememberLearnBrowse(slug, query)
                          }}>
                          <ExplorerIcon type="file" />{item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
