import Link from 'next/link'
import { Suspense } from 'react'
import { FormulaReferenceBack } from '@/features/learn/formula-reference-back'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LessonFormula } from '@/features/learn/lesson-formulas'
import styles from '@/features/learn/lesson-formulas.module.css'
import layout from '@/features/learn/learn-layout.module.css'
import { SiteHeader } from '@/shared/site/site-header'
import { publicCatalog } from '@/content/catalog'
import { getTopic, learnTopicFormulaHref, learnTopicHref } from '@/content/topics'
import { sitePath } from '@/shared/site/site'

export function generateStaticParams() {
  const slugs = publicCatalog.formulaTopicSlugs
  // Static export requires a parameter even when the catalog has no formulas. Keep the old URL as a 404.
  return (slugs.length ? slugs : ['systems']).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic || !publicCatalog.formulaTopicSlugs.includes(topic.slug)) return {}
  return {
    title: `${topic.label} Formula Reference`,
    alternates: { canonical: sitePath(learnTopicFormulaHref(topic.slug)) },
  }
}

export default async function FormulaReferencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic || !publicCatalog.formulaTopicSlugs.includes(topic.slug)) notFound()
  const formulas = publicCatalog.topicFormulas(topic.slug)
  const lessons = publicCatalog.topicLessons(topic.slug)
  const entries = lessons.flatMap(({ id, title }) => {
    const matches = formulas.filter(({ lessonId }) => lessonId === id)
    return matches.length ? [{ id, title, formulas: matches }] : []
  })

  return (
    <div className={`page-shell ${layout.shell}`} data-reading-surface>
      <SiteHeader active="Learn" reading />
      <main className={styles.topicReference}>
        <Suspense fallback={<Link className={styles.backLink} href={learnTopicHref(topic.slug)}>← Back to {topic.label}</Link>}>
          <FormulaReferenceBack topicHref={learnTopicHref(topic.slug)} topicTitle={topic.label}
            lessons={lessons.map(({ id, title }) => ({ id, title, hasFormulas: entries.some((entry) => entry.id === id) }))} />
        </Suspense>
        <div className={styles.eyebrow}>{topic.label === 'Systems' ? 'System Design' : topic.label}</div>
        <h1>Formula Reference</h1>
        <p className={styles.lede}>Formulas organized by lesson, with definitions and links to their original explanations.</p>
        {entries.map(({ id, title, formulas }) => (
          <section key={id} aria-labelledby={`lesson-${id}`}>
            <h2 id={`lesson-${id}`}>{title} <Link className={styles.openLesson}
              href={`/learn/${id}/#${formulas[0].anchor}`}>Open lesson ↗</Link></h2>
            <div className={styles.reviewFormulas}>
              {formulas.map((formula) => <LessonFormula key={formula.id} formula={formula} lessonTitle={title} />)}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
