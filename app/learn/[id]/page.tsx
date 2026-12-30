import { assetPath } from '@/shared/site/asset-path'
import type { Metadata } from 'next'
import type { ComponentProps } from 'react'
import { notFound } from 'next/navigation'
import { InlineQuiz } from '@/features/assessment/inline-quiz'
import { MdxContent } from '@/features/learn/mdx-content'
import { CachingFormulas } from '@/features/simulations/caching/lesson/caching-formulas'
import { CachingEvictionSteps, CachingLessonIllustration, CachingSimulatorPreview } from '@/features/simulations/caching/lesson/caching-insets'
import { LessonNeighbors, LessonPosition, LessonRails, LessonTopicBreadcrumb, LessonTopicContext } from '@/features/learn/lesson-navigator'
import styles from '@/features/learn/learn-layout.module.css'
import { LearningHeader } from '@/features/learning-navigation/module-context-nav'
import { SiteHeader } from '@/shared/site/site-header'
import { getArticleHeadings, splitArticleReferences } from '@/content/lessons'
import { questionsForLesson, summarizeModule } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'
import { getTopic } from '@/content/topics'
import { sitePath } from '@/shared/site/site'

import { cachingPracticeEnabled } from '@/features/practice/caching-practice-enabled'
import { LearnCompletion } from '@/features/learn/learn-completion'
import { withLessonPractice } from '@/features/practice/tree-practice-enabled'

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
  const { body } = splitArticleReferences(article.source)
  const headings = getArticleHeadings(body)
  const questions = module ? questionsForLesson(module, id) : []
  const summary = module && withLessonPractice(summarizeModule(module))
  const lessonPractice = summary?.lessonPractice?.[id]
  const practiceHref = module?.companionLesson?.articleId === id ? module.companionLesson.practiceHref : module?.practiceHref
  if (questions.length) headings.push(checkHeading)
  const topics = article.topics.map((slug) => ({
    slug,
    label: getTopic(slug)?.label ?? slug,
    lessons: publicCatalog.topicLessons(slug).map(({ id, title }) => ({ id, title })),
  }))
  const isCaching = id === '019'
  const isAvl = id === 'avl-trees'
  const isBst = id === 'binary-search-trees'
  const examples: ComponentProps<typeof MdxContent>['examples'] = isAvl
    ? {
        AvlRotationExample: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-example')).AvlRotationExample,
        AvlDeletionTrace: (await import('@/features/simulations/binary-search-trees/lesson/avl-deletion-trace')).AvlDeletionTrace,
        AvlRightRotationDiagram: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-diagrams')).AvlRightRotationDiagram,
        AvlDoubleRotationDiagram: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-diagrams')).AvlDoubleRotationDiagram,
      }
    : isBst
      ? await (async () => {
          const trace = await import('@/features/simulations/binary-search-trees/lesson/bst-lesson-trace')
          return {
            BstOrderingTrace: trace.BstOrderingTrace,
            BstSearchInsertTrace: trace.BstSearchInsertTrace,
            BstDeletionTrace: trace.BstDeletionTrace,
            BstTraversalTrace: trace.BstTraversalTrace,
            BstShapeTrace: trace.BstShapeTrace,
            BstNeighborDiagram: trace.BstNeighborDiagram,
          }
        })()
      : isCaching
        ? {
            CachingLessonExample: (await import('@/features/simulations/caching/lesson/caching-lesson-example')).CachingLessonExample,
            CachingSimulatorPreview, CachingEvictionSteps, CachingLessonIllustration, CachingFormulas,
            // Prune the activity's client assets from builds that exclude the Caching lesson.
            ...(process.env.STKWISE_EXPORT_CACHING_LESSON === '1' && {
              LruGetExercise: (await import('@/features/simulations/caching/lesson/lru-get-exercise')).LruGetExercise,
            }),
          }
        : undefined

  return (
    <div className={`page-shell ${styles.shell}`} data-reading-surface>
      <LessonTopicContext key={id} id={id} topics={topics} availableTopics={publicCatalog.topicSlugs}>
        {summary ? <LearningHeader module={summary} current="Learn" lessonId={id} topicLink={<LessonTopicBreadcrumb />} /> : <SiteHeader active="Learn" reading />}
        <main className={isCaching ? `${styles.reading} ${styles.cachingReading}` : styles.reading}>
          <LessonRails headings={headings} formulaTopics={publicCatalog.formulaTopicSlugs.filter((slug) => article.topics.includes(slug))} />
          <article className={isCaching ? `${styles.editorial} ${styles.cachingEditorial}` : styles.editorial}>
            <header className={styles.lessonHeader}>
              {isCaching ? <p className={styles.cachingEyebrow}>Systems / Foundations</p>
                : <LessonPosition linkedHeader={Boolean(module)} />}
              <h1>{isAvl ? 'AVL Trees' : article.title}</h1>
              <p className={styles.lede}>{isAvl ? 'Keep a binary search tree balanced with rotations.' : article.description}</p>
            </header>
            {!isAvl && !isBst && !isCaching && article.heroImage && <img data-lesson-illustration className={`lesson-image ${styles.lessonImage}`} src={assetPath(article.heroImage)} alt={`${article.title} illustration`} />}
            <MdxContent source={body} examples={examples} />
            {module && <InlineQuiz moduleId={lessonPractice?.assessmentId ?? module.id} practiceHref={practiceHref!} questions={questions} lessonId={id} surface="lesson" anchorId={checkHeading.id} />}
            {isCaching && cachingPracticeEnabled && module && <LearnCompletion moduleId={module.id} practiceHref={module.practiceHref} />}
            {lessonPractice?.scored && <LearnCompletion moduleId={lessonPractice.assessmentId} practiceHref={practiceHref} />}
            <LessonNeighbors />
          </article>
        </main>
      </LessonTopicContext>
    </div>
  )
}
