'use client'

import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArticleCard } from '@/components/article-card'
import { TopicExplorer, rememberLearnBrowse } from '@/components/topic-explorer'
import type { ArticleMeta } from '@/lib/content'
import type { Topic } from '@/lib/topics'
import { topicLabel } from '@/lib/topics'
import styles from './learn-layout.module.css'

function SearchLocation({ restore }: { restore: (query: string) => void }) {
  const query = useSearchParams().get('q') ?? ''
  useEffect(() => restore(query), [query, restore])
  return null
}

export function LearnLibrary({
  articles, topic, featuredId, children,
}: {
  articles: ArticleMeta[]
  topic?: Topic
  featuredId?: string
  children?: ReactNode
}) {
  const [query, setQuery] = useState('')
  const topicSlug = topic?.slug

  const restoreQuery = useCallback((value: string) => {
    setQuery(value)
    rememberLearnBrowse(topicSlug, value)
  }, [topicSlug])

  function updateSearch(value: string) {
    setQuery(value)
    const url = new URL(window.location.href)
    if (value) url.searchParams.set('q', value)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
    rememberLearnBrowse(topicSlug, value)
  }

  const normalized = query.trim().toLowerCase()
  const filtered = articles.filter((article) => {
    if (!normalized) return !topicSlug || (article.topics.includes(topicSlug) && article.id !== featuredId)
    return [article.title, article.description, ...article.tags, ...article.topics.map(topicLabel)]
      .join(' ').toLowerCase().includes(normalized)
  })

  const shown = filtered.length + (!normalized && featuredId ? 1 : 0)
  const onlyFeatured = Boolean(!normalized && featuredId && filtered.length === 0)

  return (
    <div className={styles.workspace}>
      <Suspense><SearchLocation restore={restoreQuery} /></Suspense>
      <TopicExplorer lessons={articles} selectedTopic={topicSlug} />
      <div className={styles.library}>
        <section aria-labelledby="all-lessons-heading">
          <div className={styles.searchRow}>
            <label className="search-field">
              <span className="sr-only">Search lessons</span>
              <input value={query} onChange={(event) => updateSearch(event.target.value)} placeholder="Search all lessons" type="search" />
            </label>
            <span className={styles.resultCount} role="status">{shown} shown</span>
          </div>
          {!normalized && children}
          <h2 className={onlyFeatured ? 'sr-only' : styles.editorialHeading} id="all-lessons-heading">
            {normalized ? 'Search results' : topic ? (onlyFeatured ? 'Lessons' : 'More lessons') : 'All lessons'}
          </h2>
          {filtered.length > 0 ? (
            <div className={`article-grid ${styles.tiles}`}>
              {filtered.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          ) : !onlyFeatured ? (
            <p className="empty-state">No lessons match that search.</p>
          ) : null}
        </section>
      </div>
    </div>
  )
}
