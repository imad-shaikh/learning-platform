'use client'

import { useMemo, useState } from 'react'
import { ArticleCard } from '@/components/article-card'
import type { ArticleMeta } from '@/lib/content'
import type { Topic } from '@/lib/topics'

export function LearnLibrary({ articles, topics }: { articles: ArticleMeta[]; topics: readonly Topic[] }) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('all')
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return articles.filter((article) => {
      const matchesTopic = topic === 'all' || article.topics.includes(topic as ArticleMeta['topics'][number])
      const haystack = `${article.title} ${article.description} ${article.tags.join(' ')}`.toLowerCase()
      return matchesTopic && (!normalized || haystack.includes(normalized))
    })
  }, [articles, query, topic])

  return (
    <section className="library-results" aria-labelledby="all-lessons-heading">
      <div className="library-toolbar">
        <label className="search-field"><span className="sr-only">Search lessons</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lessons" type="search" /></label>
        <label className="topic-select"><span className="sr-only">Filter lessons by topic</span><select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="all">All topics</option>{topics.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}</select></label>
      </div>
      <div className="section-heading-row library-heading"><h2 id="all-lessons-heading">Lessons</h2><span className="muted-label">{filtered.length} shown</span></div>
      {filtered.length > 0 ? <div className="article-grid">{filtered.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : <div className="empty-state"><h3>No lessons match that search.</h3><p>Try another phrase or choose a different topic.</p></div>}
    </section>
  )
}
