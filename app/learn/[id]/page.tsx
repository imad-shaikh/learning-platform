import { assetPath } from '@/lib/asset-path'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MdxContent } from '@/components/mdx-content'
import { SiteHeader } from '@/components/site-header'
import { getArticle, getArticleIds } from '@/lib/content'

export function generateStaticParams() {
  return getArticleIds().map((id) => ({ id }))
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const article = getArticle(id)
  if (!article) notFound()

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <article className="article-page">
          <div className="article-breadcrumbs"><Link href="/learn">Learn</Link><span aria-hidden="true">/</span><span>{article.topics[0] ?? 'Foundations'}</span></div>
          <header className="article-header">
            <p className="eyebrow">{article.badge ?? 'Engineering lesson'}</p>
            <h1>{article.title}</h1>
            <p className="article-lede">{article.description}</p>
            <div className="article-meta article-meta-large"><span>{article.dateLabel}</span><span aria-hidden="true">·</span><span>{article.tags.slice(0, 3).join(' · ')}</span></div>
          </header>
          {article.heroImage ? <img className="article-hero-image" src={assetPath(article.heroImage)} alt="" /> : null}
          {article.id === '020' ? <section className="module-bridge" aria-label="Load balancing module"><p className="eyebrow">Complete the loop</p><h2>Learn it. Experiment with it. Practice it.</h2><p>Use the deterministic playground to watch routing, queues, capacity, and recovery change the outcome. Then test your understanding with review questions.</p><div className="hero-actions"><Link href="/playground" className="button button-primary">Open the playground <span aria-hidden="true">↗</span></Link><Link href="/practice" className="button button-secondary">Start practice</Link></div></section> : null}
          <MdxContent source={article.source} />
        </article>
      </main>
    </div>
  )
}
