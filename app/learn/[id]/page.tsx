import { assetPath } from '@/lib/asset-path'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MdxContent } from '@/components/mdx-content'
import { ArticleToc, LessonNavigator } from '@/components/lesson-navigator'
import { ModuleContextNav } from '@/components/module-context-nav'
import { SiteHeader } from '@/components/site-header'
import { getArticle, getArticleHeadings, getArticleIds, getTopicArticles } from '@/lib/content'
import { getModuleByArticleId } from '@/lib/modules'
import { getTopic } from '@/lib/topics'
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
  const articleTopics = article.topics.map((slug) => getTopic(slug)).filter((item): item is NonNullable<typeof item> => Boolean(item))
  const topic = articleTopics[0]
  const topicArticles = topic ? getTopicArticles(topic.slug) : [article]
  const headings = getArticleHeadings(article.source)

  return (
    <div className="page-shell">
      <SiteHeader active="Learn" />
      <main>
        <article className="article-page">
          <div className="article-breadcrumbs"><Link href="/learn">Learn</Link><span aria-hidden="true">/</span><span>{article.topics[0] ?? 'Foundations'}</span></div>
          {topic ? <LessonNavigator article={article} topic={topic} topicArticles={topicArticles} articleTopics={articleTopics} /> : null}
          <header className="article-header">
            <h1>{article.title}</h1>
            <p className="article-lede">{article.description}</p>
            <div className="article-meta article-meta-large"><span>{article.dateLabel}</span><span aria-hidden="true">·</span><span>{article.tags.slice(0, 3).join(' · ')}</span></div>
          </header>
          {article.heroImage ? <img className="article-hero-image" src={assetPath(article.heroImage)} alt={`${article.title} illustration`} /> : null}
          {module ? <section className="module-bridge" aria-label={`${module.title} learning module`}><h2>{module.title}</h2><p>{module.description}</p><ModuleContextNav module={module} current="Learn" lessonId={article.id} /></section> : null}
          <ArticleToc headings={headings} />
          <MdxContent source={article.source} />
        </article>
      </main>
    </div>
  )
}
