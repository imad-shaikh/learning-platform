import Link from 'next/link'
import { assetPath } from '@/lib/asset-path'
import type { ArticleMeta } from '@/lib/content'
import { topicLabel } from '@/lib/topics'
import { ArrowUpRight } from '@/components/control-icons'

export function ArticleCard({ article, featured = false }: { article: ArticleMeta; featured?: boolean }) {
  return (
    <article className={featured ? 'article-card article-card-featured' : 'article-card'}>
      <Link href={`/learn/${article.id}`} className="article-card-link" aria-label={article.title}>
        {article.heroImage ? (
          <div className="article-card-image">
            <img src={assetPath(article.heroImage)} alt={`${article.title} illustration`} loading="lazy" />
          </div>
        ) : (
          <div className="article-card-image article-card-image-empty" aria-hidden="true">
            <span>{article.id}</span>
          </div>
        )}
        <div className="article-card-body">
          <div className="article-meta">
            <span>{article.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article.topics[0] ? topicLabel(article.topics[0]) : 'Foundations'}</span>
          </div>
          <h3>{article.title} <ArrowUpRight /></h3>
          <p>{article.description}</p>
        </div>
      </Link>
    </article>
  )
}
