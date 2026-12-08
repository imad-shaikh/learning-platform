import { assetPath } from '@/lib/asset-path'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MdxContent } from '@/components/mdx-content'
import { SiteHeader } from '@/components/site-header'
import { getArticle, getArticleIds } from '@/lib/content'
import { getModuleByArticleId } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export function generateStaticParams() {
  return getArticleIds().map((id) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const article = getArticle(id)
  if (!article) return {}
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: sitePath(`/learn/${article.id}/`) },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const article = getArticle(id)
  if (!article) notFound()
  const module = getModuleByArticleId(article.id)

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <article className="article-page">
          <div className="article-breadcrumbs"><Link href="/learn">Learn</Link><span aria-hidden="true">/</span><span>{article.topics[0] ?? 'Foundations'}</span></div>
          <header className="article-header">
            <h1>{article.title}</h1>
            <p className="article-lede">{article.description}</p>
            <div className="article-meta article-meta-large"><span>{article.dateLabel}</span><span aria-hidden="true">·</span><span>{article.tags.slice(0, 3).join(' · ')}</span></div>
          </header>
          {article.heroImage ? <img className="article-hero-image" src={assetPath(article.heroImage)} alt={`${article.title} illustration`} /> : null}
          {module ? <section className="module-bridge" aria-label={`${module.title} learning module`}><h2>{module.title}</h2><p>{module.description}</p><div className="hero-actions">{module.simulationHref ? <Link href={module.simulationHref} className="button button-primary">{module.simulationLabel ?? 'Open simulation'} <span aria-hidden="true">↗</span></Link> : null}<Link href={module.practiceHref} className="button button-secondary">{module.practiceLabel}</Link></div></section> : null}
          <MdxContent source={article.source} />
        </article>
      </main>
    </div>
  )
}
