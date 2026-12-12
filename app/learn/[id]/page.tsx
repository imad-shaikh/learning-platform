import { assetPath } from '@/lib/asset-path'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InlineQuiz } from '@/components/inline-quiz'
import { MdxContent } from '@/components/mdx-content'
import { ArticleToc } from '@/components/article-toc'
import { LessonNeighbors } from '@/components/lesson-navigator'
import { TopicExplorer } from '@/components/topic-explorer'
import styles from '@/components/learn-layout.module.css'
import { ModuleContextNav } from '@/components/module-context-nav'
import { SiteHeader } from '@/components/site-header'
import { getArticle, getArticleHeadings, getArticleIds, getArticleCards, getTopicArticles } from '@/lib/content'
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
  const topic = article.topics[0] ? getTopic(article.topics[0]) : undefined
  const headings = getArticleHeadings(article.source)
  const links = getArticleCards().map(({ id, title, topics }) => ({ id, title, topics }))
  const currentLesson = { id: article.id, title: article.title, topics: article.topics }

  return (
    <div className={`page-shell ${styles.shell}`}>
      <SiteHeader active="Learn" />
      <main className={`${styles.workspace} ${styles.reading}`}>
        <TopicExplorer lessons={links} currentLesson={currentLesson} />
        <article className={styles.editorial}>
          <div className="article-breadcrumbs">
            <Link href="/learn">Learn</Link>
            {topic ? <><span aria-hidden="true">/</span><Link href={`/learn/topic/${topic.slug}`}>{topic.label}</Link></> : null}
          </div>
          <header className="article-header">
            <h1>{article.title}</h1>
            <p className="article-lede">{article.description}</p>
            <div className="article-meta article-meta-large"><span>{article.dateLabel}</span><span aria-hidden="true">·</span><span>{article.tags.slice(0, 3).join(' · ')}</span></div>
          </header>
          {module && <ModuleContextNav module={module} current="Learn" lessonId={article.id} />}
          <div className={`${styles.readingGrid} ${headings.length >= 4 ? styles.hasContents : ''}`}>
            <ArticleToc headings={headings} />
            <div className={styles.readingBody}>
              {article.heroImage && <img className="article-hero-image" src={assetPath(article.heroImage)} alt={`${article.title} illustration`} />}
              <MdxContent source={article.source} />
              {module && <InlineQuiz module={module} lessonId={article.id} surface="lesson" />}
              {topic && <LessonNeighbors article={article} topic={topic} topicArticles={getTopicArticles(topic.slug)} />}
            </div>
          </div>
        </article>
      </main>
    </div>
  )
}
