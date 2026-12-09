import Link from 'next/link'
import type { ArticleHeading, ArticleMeta } from '@/lib/content'
import type { Topic } from '@/lib/topics'

type LessonNavigatorProps = {
  article: ArticleMeta
  topic: Topic
  topicArticles: ArticleMeta[]
  articleTopics: Topic[]
}

export function LessonNavigator({ article, topic, topicArticles, articleTopics }: LessonNavigatorProps) {
  const currentIndex = topicArticles.findIndex((item) => item.id === article.id)
  const previous = currentIndex > 0 ? topicArticles[currentIndex - 1] : undefined
  const next = currentIndex >= 0 && currentIndex < topicArticles.length - 1 ? topicArticles[currentIndex + 1] : undefined

  return (
    <>
      <nav className="lesson-navigator" aria-label={`${topic.label} lesson navigation`}>
        <div className="lesson-navigator-heading">
          <div><span className="eyebrow">Topic</span><strong>{topic.label}</strong></div>
          <span className="muted-label">{currentIndex + 1} of {topicArticles.length}</span>
        </div>
        <div className="lesson-topic-links" aria-label="Article topics">
          {articleTopics.map((item) => item.slug === topic.slug
            ? <span key={item.slug} className="lesson-topic-link lesson-topic-link-active" aria-current="page">{item.label}</span>
            : <Link key={item.slug} href={`/learn/topic/${item.slug}`} className="lesson-topic-link">{item.label}</Link>)}
        </div>
        <details className="lesson-navigator-details">
          <summary>Browse {topic.label} lessons</summary>
          <div className="lesson-navigator-list">
            {topicArticles.map((item) => (
              <Link key={item.id} href={`/learn/${item.id}`} className={item.id === article.id ? 'lesson-navigator-item lesson-navigator-item-active' : 'lesson-navigator-item'} aria-current={item.id === article.id ? 'page' : undefined}>
                <span>{item.title}</span>
                {item.id === article.id ? <small>Current lesson</small> : null}
              </Link>
            ))}
          </div>
        </details>
        {previous || next ? (
          <div className="lesson-neighbor-links">
            {previous ? <Link href={`/learn/${previous.id}`} className="lesson-neighbor lesson-neighbor-previous"><small>Previous</small><span>{previous.title}</span></Link> : <span />}
            {next ? <Link href={`/learn/${next.id}`} className="lesson-neighbor lesson-neighbor-next"><small>Next</small><span>{next.title}</span></Link> : <span />}
          </div>
        ) : null}
      </nav>

    </>
  )
}

export function ArticleToc({ headings }: { headings: ArticleHeading[] }) {
  if (headings.length < 4) return null

  return (
    <details className="article-toc">
      <summary>On this page</summary>
      <nav aria-label="Table of contents">
        <ol>
          {headings.map((heading) => <li key={heading.id} className={heading.level === 3 ? 'article-toc-subheading' : undefined}><a href={`#${heading.id}`}>{heading.title}</a></li>)}
        </ol>
      </nav>
    </details>
  )
}
