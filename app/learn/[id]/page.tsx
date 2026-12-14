import { assetPath } from '@/lib/asset-path'
import type { Metadata } from 'next'
import type { ComponentProps } from 'react'
import { notFound } from 'next/navigation'
import { InlineQuiz } from '@/components/inline-quiz'
import { MdxContent } from '@/components/mdx-content'
import { CachingFormulas } from '@/components/lesson-formulas'
import { CachingEvictionSteps, CachingLessonIllustration, CachingSimulatorPreview } from '@/components/lesson-insets'
import { LessonNeighbors, LessonPosition, LessonRails, LessonTopicBreadcrumb, LessonTopicContext } from '@/components/lesson-navigator'
import styles from '@/components/learn-layout.module.css'
import { LearningHeader } from '@/components/module-context-nav'
import { SiteHeader } from '@/components/site-header'
import { getArticleHeadings, splitArticleReferences } from '@/lib/content'
import { questionsForLesson, summarizeModule } from '@/lib/modules'
import { publicCatalog } from '@/lib/publication'
import { getTopic } from '@/lib/topics'
import { sitePath } from '@/lib/site'

const checkHeading = { id: 'check-your-understanding', title: 'Check your understanding', level: 2 } as const

export function generateStaticParams() {
  return publicCatalog.lessonIds.map((id) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const article = publicCatalog.lesson(id)
  if (!article) return {}
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: sitePath(`/learn/${article.id}/`) },
    openGraph: { type: 'article', publishedTime: new Date(article.pubDate).toISOString() },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const article = publicCatalog.lesson(id)
  if (!article) notFound()
  const module = publicCatalog.moduleForLesson(id)
  const { body, references } = splitArticleReferences(article.source)
  const headings = getArticleHeadings(body)
  const questions = module ? questionsForLesson(module, id) : []
  if (questions.length) headings.push(checkHeading)
  const topics = article.topics.map((slug) => ({
    slug,
    label: getTopic(slug)?.label ?? slug,
    lessons: publicCatalog.topicLessons(slug).map(({ id, title }) => ({ id, title })),
  }))
  const isCaching = id === '019'
  const isAvl = id === 'avl-trees'
  const examples: ComponentProps<typeof MdxContent>['examples'] = isAvl
    ? { AvlRotationExample: (await import('@/components/avl-rotation-example')).AvlRotationExample }
    : isCaching
      ? { CachingLessonExample: (await import('@/components/caching-lesson-example')).CachingLessonExample, CachingSimulatorPreview, CachingEvictionSteps, CachingLessonIllustration, CachingFormulas }
      : undefined

  return (
    <div className={`page-shell ${styles.shell}`}>
      <LessonTopicContext key={id} id={id} topics={topics} availableTopics={publicCatalog.topicSlugs}>
        {module ? <LearningHeader module={summarizeModule(module)} current="Learn" lessonId={id} topicLink={<LessonTopicBreadcrumb />} /> : <SiteHeader active="Learn" />}
        <main className={isCaching ? `${styles.reading} ${styles.cachingReading}` : styles.reading}>
          <LessonRails headings={headings} formulaTopics={publicCatalog.formulaTopicSlugs.filter((slug) => article.topics.includes(slug))} />
          <article className={isCaching ? `${styles.editorial} ${styles.cachingEditorial}` : styles.editorial}>
            <header className={styles.lessonHeader}>
              {isCaching ? <p className={styles.cachingEyebrow}>Systems / Foundations</p>
                : <LessonPosition linkedHeader={Boolean(module)} />}
              <h1>{isAvl ? 'AVL Trees' : article.title}</h1>
              <p className={styles.lede}>{isAvl ? 'Keep a binary search tree balanced with rotations.' : article.description}</p>
            </header>
            {isAvl && <div className={styles.objective}>
              <strong>Learning goal</strong>
              <p>Calculate balance factors, predict a rotation and explain why it preserves ordering.</p>
            </div>}
            {!isAvl && !isCaching && article.heroImage && <img data-lesson-illustration className={`lesson-image ${styles.lessonImage}`} src={assetPath(article.heroImage)} alt={`${article.title} illustration`} />}
            <MdxContent source={body} examples={examples} />
            {module && <InlineQuiz moduleId={module.id} practiceHref={module.practiceHref} questions={questions} lessonId={id} surface="lesson" anchorId={checkHeading.id} />}
            {references && <details id="sources" className={styles.references}>
              <summary>References and attribution</summary>
              <MdxContent source={references} />
              {article.assetProvenance && <p>Illustrations: {article.assetProvenance.attribution ?? article.assetProvenance.source} · {article.assetProvenance.license}</p>}
            </details>}
            <LessonNeighbors />
          </article>
        </main>
      </LessonTopicContext>
    </div>
  )
}
