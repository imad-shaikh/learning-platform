'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { ArticleToc } from '@/features/learn/article-toc'
import { ChevronDown, ListIcon } from '@/components/control-icons'
import { learnBrowseHref, readLearnBrowse } from '@/features/learn/topic-explorer'
import type { ArticleHeading, ArticleMeta } from '@/content/lessons'
import { learnTopicFormulaHref, type Topic, type TopicSlug } from '@/content/topics'
import styles from './learn-layout.module.css'

export type LessonTopic = {
  slug: Topic['slug']
  label: string
  lessons: Pick<ArticleMeta, 'id' | 'title'>[]
}

const emptyBrowse = { topic: undefined, query: '' }
const LessonContext = createContext<{ id: string; topic?: LessonTopic; index: number; browseHref?: string }>({ id: '', index: -1 })

export function LessonTopicContext({ id, topics, availableTopics, children }: { id: string; topics: LessonTopic[]; availableTopics: readonly TopicSlug[]; children: ReactNode }) {
  const [browse, setBrowse] = useState<ReturnType<typeof readLearnBrowse>>(emptyBrowse)
  useEffect(() => setBrowse(readLearnBrowse()), [id])
  const topic = topics.find(({ slug }) => slug === browse.topic) ?? topics[0]
  const browseTopic = browse.topic && availableTopics.includes(browse.topic) ? browse.topic : undefined
  const index = topic?.lessons.findIndex((lesson) => lesson.id === id) ?? -1
  return (
    <LessonContext.Provider value={{ id, topic, index, browseHref: browse.query.trim() ? learnBrowseHref(browseTopic, browse.query) : undefined }}>
      {children}
    </LessonContext.Provider>
  )
}

const number = (value: number) => String(value).padStart(2, '0')

export function LessonTopicBreadcrumb() {
  const { topic } = useContext(LessonContext)
  return topic ? <Link prefetch={false} href={learnBrowseHref(topic.slug)}>{topic.label}</Link> : null
}

export function LessonPosition({ linkedHeader }: { linkedHeader: boolean }) {
  const { topic, index } = useContext(LessonContext)
  return (
    <>
      {topic && !linkedHeader && <nav className={styles.breadcrumb} aria-label="Lesson breadcrumb">
        <Link prefetch={false} href="/learn">Learn</Link><span aria-hidden="true">/</span><Link prefetch={false} href={learnBrowseHref(topic.slug)}>{topic.label}</Link>
      </nav>}
      {topic && index >= 0 && <p className={styles.lessonPosition}>Lesson {number(index + 1)} / {number(topic.lessons.length)}</p>}
    </>
  )
}

export function LessonRails({ headings, formulaTopics = [] }: { headings: ArticleHeading[]; formulaTopics?: readonly TopicSlug[] }) {
  const { id, topic, browseHref } = useContext(LessonContext)
  const topicPanel = useId()
  const contentsPanel = useId()
  const contentsButton = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState<'topic' | 'contents' | null>(null)
  const toggle = (panel: 'topic' | 'contents') => setOpen((current) => current === panel ? null : panel)
  useEffect(() => {
    if (open !== 'contents') return

    function handleOutsideClick(event: globalThis.MouseEvent) {
      const target = event.target
      if (!(target instanceof Node) || contentsButton.current?.contains(target) ||
          document.getElementById(contentsPanel)?.contains(target)) return
      setOpen((current) => current === 'contents' ? null : current)
    }

    document.addEventListener('click', handleOutsideClick, true)
    return () => document.removeEventListener('click', handleOutsideClick, true)
  }, [open, contentsPanel])

  function toggleContents(event: MouseEvent<HTMLButtonElement>) {
    toggle('contents')
    if (open !== 'contents' && event.detail === 0) {
      window.requestAnimationFrame(() => document.getElementById(contentsPanel)?.querySelector('a')?.focus({ preventScroll: true }))
    }
  }
  function dismissContents(event: KeyboardEvent) {
    if (event.key !== 'Escape' || open !== 'contents' || !contentsButton.current?.getClientRects().length) return
    event.preventDefault()
    setOpen(null)
    contentsButton.current.focus()
  }
  return (
    <>
      <div className={styles.railControls}>
        {topic && <button type="button" className={styles.topicToggle} aria-controls={topicPanel} aria-expanded={open === 'topic'} onClick={() => toggle('topic')}><span aria-hidden="true">≡</span> Topic lessons</button>}
        {headings.length > 0 && <button type="button" className={styles.contentsToggle} ref={contentsButton} onKeyDown={dismissContents} aria-controls={contentsPanel} aria-expanded={open === 'contents'} onClick={toggleContents}><ListIcon /> Contents <ChevronDown /></button>}
      </div>
      {topic && <aside id={topicPanel} className={styles.topicRail} data-expanded={open === 'topic'}>
        <nav aria-label="Topic lessons">
          <Link prefetch={false} className={styles.railBack} href={browseHref ?? '/learn'}>{browseHref ? '← Back to search results' : '← All topics'}</Link>
          <Link prefetch={false} className={styles.railTopic} href={learnBrowseHref(topic.slug)}>{topic.label}</Link>
          <p className={styles.railCount}>{topic.lessons.length} {topic.lessons.length === 1 ? 'lesson' : 'lessons'}</p>
          <ol className={styles.railLessons}>
            {topic.lessons.map((lesson, position) => <li key={lesson.id}>
              <Link prefetch={false} href={`/learn/${lesson.id}`} aria-label={lesson.title} aria-current={lesson.id === id ? 'page' : undefined}>
                <span aria-hidden="true">{number(position + 1)}</span>{lesson.title.split(': ')[0]}
              </Link>
            </li>)}
          </ol>
          {formulaTopics.includes(topic.slug) && <Link className={styles.railFormula} prefetch={false}
            href={`${learnTopicFormulaHref(topic.slug)}?lesson=${encodeURIComponent(id)}`}>
            <span aria-hidden="true">∑</span> Formula Reference
          </Link>}
        </nav>
      </aside>}
      <ArticleToc headings={headings} panelId={contentsPanel} open={open === 'contents'} close={() => setOpen(null)} onKeyDown={dismissContents} />
    </>
  )
}

export function LessonNeighbors() {
  const { topic, index } = useContext(LessonContext)
  if (!topic || index < 0) return null
  const previous = topic.lessons[index - 1]
  const next = topic.lessons[index + 1]
  const overview = learnBrowseHref(topic.slug)
  return (
    <nav className={styles.neighbors} aria-label={`${topic.label} lesson navigation`}>
      {previous || next ? <Link prefetch={false} href={previous ? `/learn/${previous.id}` : overview}>
        <small>{previous ? '← Previous lesson' : '← Back'}</small><span>{previous?.title ?? 'Topic overview'}</span>
      </Link> : <span />}
      <Link prefetch={false} href={next ? `/learn/${next.id}` : overview}>
        <small>{next ? 'Next lesson →' : 'End of topic →'}</small><span>{next?.title ?? 'Topic overview'}</span>
      </Link>
    </nav>
  )
}
