'use client'

import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import type { ArticleMeta, getCurriculum } from '@/content/lessons'
import { getTopic, learnTopicHref, topicLabel, topics, type TopicSlug } from '@/content/topics'
import styles from './learn-layout.module.css'

type LessonLink = Pick<ArticleMeta, 'id' | 'title' | 'topics'>
const folderKey = 'stkwise:learn-folders'
const browseKey = 'stkwise:learn-browse'
const defaultFolders: TopicSlug[] = ['data-structures-algorithms']

export function learnBrowseHref(topic?: TopicSlug, query = '') {
  const path = topic ? learnTopicHref(topic) : '/learn'
  return query ? `${path}/?${new URLSearchParams({ q: query })}` : path
}

export function rememberLearnBrowse(topic: TopicSlug | undefined, query: string) {
  try {
    sessionStorage.setItem(browseKey, JSON.stringify({ topic, query }))
  } catch {}
}

export function readLearnBrowse() {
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
  lessons, curriculum, selectedTopic,
}: {
  lessons: LessonLink[]
  curriculum: ReturnType<typeof getCurriculum>
  selectedTopic?: TopicSlug
}) {
  const id = useId()
  const [open, setOpen] = useState<TopicSlug[]>(defaultFolders)
  const [mobileOpen, setMobileOpen] = useState(false)
  const topic = selectedTopic

  useEffect(() => {
    setMobileOpen(false)
    const folders = readFolders()
    setOpen(topic && !folders.includes(topic) ? [...folders, topic] : folders)
  }, [topic])

  function toggleFolder(slug: TopicSlug) {
    const next = open.includes(slug) ? open.filter((item) => item !== slug) : [...open, slug]
    setOpen(next)
    try { sessionStorage.setItem(folderKey, JSON.stringify(next)) } catch {}
  }

  const currentOverview = !topic
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]))

  return (
    <aside className={styles.explorer}>
      <button type="button" className={styles.mobileToggle} aria-expanded={mobileOpen} aria-controls={id} onClick={() => setMobileOpen(!mobileOpen)}>
        <ExplorerIcon type="chevron" /> Browse topics
      </button>
      <div className={styles.explorerPanel} id={id} data-mobile-open={mobileOpen}>
        <nav aria-label="Lesson topics">
          <p className={styles.explorerTitle}>Topics</p>
          <Link href="/learn" prefetch={false} className={styles.allLessons} aria-current={currentOverview ? 'page' : undefined}>
            <ExplorerIcon type="folder" /><span>All lessons</span><small>{lessons.length}</small>
          </Link>
          <ul className={styles.folders}>
            {curriculum.map(({ slug, lessonIds }) => {
              const label = topicLabel(slug)
              const items = lessonIds.flatMap((id) => {
                const lesson = byId.get(id)
                return lesson ? [lesson] : []
              })
              const expanded = open.includes(slug)
              const folderId = `${id}-${slug}`
              return (
                <li key={slug}>
                  <div className={styles.folderRow} data-selected={topic === slug}>
                    <button type="button" aria-label={`${expanded ? 'Collapse' : 'Expand'} ${label} lessons`} aria-expanded={expanded} aria-controls={folderId} onClick={() => toggleFolder(slug)} disabled={!items.length}>
                      <ExplorerIcon type="chevron" />
                    </button>
                    <Link prefetch={false} href={learnBrowseHref(slug)} aria-current={topic === slug ? 'page' : undefined}>
                      <ExplorerIcon type="folder" /><span>{label}</span><small>{items.length}</small>
                    </Link>
                  </div>
                  <ul id={folderId} className={styles.files} hidden={!expanded}>
                    {expanded && items.map((item) => (
                      <li key={item.id}>
                        <Link prefetch={false} href={`/learn/${item.id}`}
                          onNavigate={() => {
                            const { query } = readLearnBrowse()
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
