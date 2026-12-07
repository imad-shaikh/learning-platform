import { assetPath } from '@/lib/asset-path'
import Link from 'next/link'
import type { ArticleMeta } from '@/lib/content'

export function ArticleCard({ article, featured = false }: { article: ArticleMeta; featured?: boolean }) {
  return (
    <article className={featured ? 'article-card article-card-featured' : 'article-card'}>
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
          <span>{article.topics[0] ?? 'Foundations'}</span>
        </div>
        <h3>
          <Link href={`/learn/${article.id}`}>{article.title}</Link>
        </h3>
        <p>{article.description}</p>
        <Link href={`/learn/${article.id}`} className="text-link">
          Read the lesson <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  )
}
