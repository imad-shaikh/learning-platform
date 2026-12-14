import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LessonFormula } from '@/components/lesson-formulas'
import styles from '@/components/lesson-formulas.module.css'
import layout from '@/components/learn-layout.module.css'
import { SiteHeader } from '@/components/site-header'
import { publicCatalog } from '@/lib/publication'
import { getTopic, learnTopicHref } from '@/lib/topics'
import { sitePath } from '@/lib/site'

export function generateStaticParams() {
  return publicCatalog.formulaTopicSlugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic || !publicCatalog.formulaTopicSlugs.includes(topic.slug)) return {}
  return {
    title: `${topic.label} Formula Reference`,
    alternates: { canonical: sitePath(`/learn/topic/${topic.slug}/formulas/`) },
  }
}

export default async function FormulaReferencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const topic = getTopic(slug)
  if (!topic || !publicCatalog.formulaTopicSlugs.includes(topic.slug)) notFound()
  const formulas = publicCatalog.topicFormulas(topic.slug)
  const entries = publicCatalog.topicLessons(topic.slug).flatMap(({ id, title }) => {
    const matches = formulas.filter(({ lessonId }) => lessonId === id)
    return matches.length ? [{ id, title, formulas: matches }] : []
  })

  return (
    <div className={`page-shell ${layout.shell}`}>
      <SiteHeader active="Learn" />
      <main className={styles.topicReference}>
        <Link className={styles.backLink} href={learnTopicHref(topic.slug)}>← Back to {topic.label}</Link>
        <div className={styles.eyebrow}>{topic.label === 'Systems' ? 'System Design' : topic.label}</div>
        <h1>Formula Reference</h1>
        <p className={styles.lede}>Equations from approved lessons, with notation and units in one place.</p>
        {entries.map(({ id, title, formulas }) => (
          <section key={id} aria-labelledby={`lesson-${id}`}>
            <h2 id={`lesson-${id}`}>{title}</h2>
            <div className={styles.reviewFormulas}>
              {formulas.map((formula) => <LessonFormula key={formula.id} formula={formula} lessonLink />)}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
