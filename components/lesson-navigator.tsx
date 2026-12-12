import Link from 'next/link'
import type { ArticleMeta } from '@/lib/content'
import type { Topic } from '@/lib/topics'

export function LessonNeighbors({ article, topic, topicArticles }: {
  article: ArticleMeta
  topic: Topic
  topicArticles: ArticleMeta[]
}) {
  const index = topicArticles.findIndex((item) => item.id === article.id)
  if (index < 0) return null
  const previous = topicArticles[index - 1]
  const next = topicArticles[index + 1]
  if (!previous && !next) return null

  return (
    <nav className="lesson-neighbor-links" aria-label={`${topic.label} lesson navigation`}>
      {previous ? <Link href={`/learn/${previous.id}`} className="lesson-neighbor"><small>Previous</small><span>{previous.title}</span></Link> : <span />}
      {next && <Link href={`/learn/${next.id}`} className="lesson-neighbor lesson-neighbor-next"><small>Next</small><span>{next.title}</span></Link>}
    </nav>
  )
}
