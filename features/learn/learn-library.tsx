'use client'

import Link from 'next/link'
import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import { TopicExplorer, rememberLearnBrowse } from '@/features/learn/topic-explorer'
import type { ArticleCard, getCurriculum } from '@/content/lessons'
import { getTopic, learnTopicHref, topicLabel, type Topic } from '@/content/topics'
import styles from './learn-layout.module.css'

function SearchLocation({ restore }: { restore: (query: string) => void }) {
  const searchParams = useSearchParams()
  useEffect(() => {
    // Read the live URL so a pending router update cannot restore an older edit.
    restore(new URLSearchParams(window.location.search).get('q') ?? '')
  }, [searchParams, restore])
  return null
}

function LessonRows({ entries }: { entries: { article: ArticleCard; position?: number }[] }) {
  return entries.length > 0 ? (
    <div>
      {entries.map(({ article, position }) => <article className="lesson-row" key={article.id}>
        <Link className={styles.lessonRow} href={`/learn/${article.id}`} prefetch={false} aria-label={article.title}>
          <span className={styles.rowIndex} aria-hidden="true">{position === undefined ? '' : String(position + 1).padStart(2, '0')}</span>
          <div><h3>{article.title}</h3><p>{article.description}</p></div>
          <small>{position === undefined && article.topics[0] ? topicLabel(article.topics[0]) : 'Lesson'}</small>
        </Link>
      </article>)}
    </div>
  ) : <p className="empty-state">No lessons match that search.</p>
}

export function LearnLibrary({ articles, curriculum, topic, children }: {
  articles: ArticleCard[]
  curriculum: ReturnType<typeof getCurriculum>
  topic?: Topic
  children?: ReactNode
}) {
  const [query, setQuery] = useState<string | null>(null)
  const topicSlug = topic?.slug
  const restoreQuery = useCallback((value: string) => {
    setQuery(value)
    rememberLearnBrowse(topicSlug, value)
  }, [topicSlug])

  function updateSearch(value: string) {
    restoreQuery(value)
    const url = new URL(window.location.href)
    if (value) url.searchParams.set('q', value)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
  }

  const normalized = query?.trim().toLowerCase()
  const matches = normalized ? articles.filter((article) =>
    [article.title, article.description, ...article.tags, ...article.topics.map(topicLabel)].join(' ').toLowerCase().includes(normalized)
  ) : []
  const byId = new Map(articles.map((article) => [article.id, article]))
  const catalog = curriculum.filter(({ slug }) => !topicSlug || slug === topicSlug).map(({ slug, lessonIds }) => ({
    slug,
    entries: lessonIds.flatMap((id, position) => {
      const article = byId.get(id)
      return article && (topicSlug || article.topics[0] === slug) ? [{ article, position }] : []
    }),
    count: lessonIds.length,
  }))
  const otherLessons = topicSlug ? [] : articles.filter(({ topics }) => !topics.length)

  return (
    <div className={styles.workspace}>
      <Suspense><SearchLocation restore={restoreQuery} /></Suspense>
      <TopicExplorer lessons={articles} curriculum={curriculum} selectedTopic={topicSlug} />
      <div className={styles.library}>
        <header className={styles.intro}>
          <h1>{topic?.label ?? 'Learn'}</h1>
          <p className={styles.lede}>{topic?.introduction ?? 'Choose a topic and work through concepts in order.'}</p>
        </header>
        <div className={styles.searchRow}>
          <label className="search-field">
            <span className="sr-only">Search lessons</span>
            <input
              value={query ?? ''}
              readOnly={query === null}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search all lessons"
              type="search"
            />
          </label>
          <span className={styles.resultCount} role="status">{(normalized ? matches.length : topic ? catalog[0]?.count ?? 0 : articles.length)} shown</span>
        </div>
        {normalized ? (
          <section aria-label="Search results"><h2 className={styles.catalogHeading}>Search results</h2>
            <LessonRows entries={matches.map((article) => ({ article }))} />
          </section>
        ) : <>
          {!topic && <h2 className="sr-only">All lessons</h2>}
          {!topic && <nav className={styles.topicCards} aria-label="Topic overviews">
            {catalog.filter(({ count }) => count > 0).map(({ slug }) => <Link href={learnTopicHref(slug)} prefetch={false} key={slug}>
              <strong>{topicLabel(slug)}</strong><p>{getTopic(slug)?.description}</p>
            </Link>)}
          </nav>}
          {catalog.filter(({ entries }) => entries.length > 0).map(({ slug, entries }) => (
            <section className={styles.catalogGroup} key={slug} aria-label={topic ? 'Lessons' : topicLabel(slug)}>
              <h2 className={styles.catalogHeading}>{topic ? 'Lessons' : <Link href={learnTopicHref(slug)} prefetch={false}>{topicLabel(slug)}</Link>}</h2>
              <LessonRows entries={entries} />
            </section>
          ))}
          {otherLessons.length > 0 && <section className={styles.catalogGroup} aria-label="Foundations"><h2 className={styles.catalogHeading}>Foundations</h2>
            <LessonRows entries={otherLessons.map((article) => ({ article }))} />
          </section>}
          {children}
        </>}
      </div>
    </div>
  )
}
