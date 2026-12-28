'use client'

import { browserProgressStorage } from '@/features/assessment/progress-storage'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown } from '@/shared/ui/control-icons'
import { loadModuleProgress, questionProgress, type ModuleProgress } from '@/features/assessment/progress'
import type { LearningModuleSummary } from '@/content/modules'
import { topics, topicLabel } from '@/content/topics'
import navigationStyles from '../learning-navigation/practice-navigation.module.css'
import styles from './practice-library.module.css'

type LessonAssessment = { id: string; title: string; href: string }

export function PracticeLibrary({ modules, pilotModuleId, lessonAssessments }: {
  modules: LearningModuleSummary[]
  pilotModuleId?: string
  // Modules scored per lesson. Each id is its own progress key.
  lessonAssessments?: Record<string, LessonAssessment[]>
}) {
  const [progressByModule, setProgressByModule] = useState<Record<string, ModuleProgress>>({})
  const [query, setQuery] = useState('')

  useEffect(() => {
    function readProgress() {
      try {
        const ids = [...modules.map(({ id }) => id), ...Object.values(lessonAssessments ?? {}).flat().map(({ id }) => id)]
        setProgressByModule(Object.fromEntries(ids.map((id) => [id, loadModuleProgress(id, browserProgressStorage())])))
      } catch {}
    }
    readProgress()
    window.addEventListener('pageshow', readProgress)
    window.addEventListener('storage', readProgress)
    return () => {
      window.removeEventListener('pageshow', readProgress)
      window.removeEventListener('storage', readProgress)
    }
  }, [modules, lessonAssessments])

  const rows = modules.map((module) => {
    const { attempted, correct } = questionProgress(progressByModule[module.id], module.questionIds)
    const total = module.questionIds.length
    const lessons = lessonAssessments?.[module.id]
    const consolidated = module.id === pilotModuleId || Boolean(lessons)
    const scopes = lessons ?? [{ id: module.id, title: '', href: module.practiceHref }]
    const activeScope = scopes.find(({ id }) => {
      const draft = progressByModule[id]?.practiceDraft
      return draft && !draft.finished
    })
    const active = Boolean(activeScope)
    const passed = scopes.filter(({ id }) => progressByModule[id]?.practicePassed === true)
    const complete = passed.length > 0
    const href = activeScope?.href ?? module.practiceHref
    const action = consolidated ? active ? 'Resume practice' : complete ? 'Continue practice' : 'Open practice' :
      attempted === 0 ? 'Start review' : attempted === total ? 'Review again' : 'Continue review'
    return { module, total, attempted, correct, action, consolidated, passed, href, resume: consolidated ? active : attempted > 0 && attempted < total }
  })
  const resume = rows.find((row) => row.resume)
  const normalized = query.trim().toLowerCase()
  const filtered = rows.filter(({ module }) => [module.title, ...module.topicSlugs.map(topicLabel)].join(' ').toLowerCase().includes(normalized))
  const groups = topics.map((topic) => ({
    topic,
    rows: filtered.filter(({ module }) => module.topicSlugs[0] === topic.slug),
  })).filter((group) => group.rows.length > 0)

  return (
    <div className={styles.library}>
      <header className={styles.intro}>
        <h1>Practice</h1>
        <p>Review a concept, check your understanding, and revisit what you missed.</p>
      </header>
      {resume && (
        <aside className={styles.resume} aria-labelledby="resume-practice">
          <div><h2 id="resume-practice">Resume {resume.module.title.toLowerCase()}</h2>{!resume.consolidated && <p>{resume.attempted} of {resume.total} questions attempted</p>}</div>
          <Link prefetch={false} href={resume.href} className="button button-primary">Resume practice <ArrowUpRight /></Link>
        </aside>
      )}
      <section aria-labelledby="practice-list-title">
        <h2 id="practice-list-title" className="sr-only">Question banks</h2>
        <div className={styles.searchRow}>
          <label className="search-field">
            <span className="sr-only">Search question banks</span>
            <input type="search" placeholder="Search all question banks" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <span role="status">{filtered.length} shown</span>
        </div>
        {groups.length === 0 && <p className="empty-state">No question banks match that search.</p>}
        <div className={styles.groups}>
          {groups.map(({ topic, rows: banks }) => (
            <details className={navigationStyles.group} key={topic.slug} open>
              <summary><ChevronDown /><span>{topic.label}</span><small>{banks.length} {banks.length === 1 ? 'bank' : 'banks'}</small></summary>
              <div className={styles.rows}>
                {banks.map(({ module, attempted, correct, total, action, consolidated, passed, href }) => (
                  <article className={styles.row} key={module.id}>
                    <div className={styles.copy}>
                      <h3>{module.title}</h3>
                      <p>{!consolidated && <>{total} questions <span aria-hidden="true">·</span> </>}<Link prefetch={false} href={`/learn/${module.articleId}`}>Read lesson</Link></p>
                    </div>
                    <div className={styles.progress}>
                      {consolidated ? passed.map(({ id, title }) => <span key={id}>{title && `${title}: `}Practice complete</span>) : <>
                        <progress aria-label={`${module.title} questions attempted`} value={attempted} max={total} />
                        <span>{attempted ? `${attempted}/${total} attempted · ${correct} correct` : 'Not started'}</span>
                      </>}
                    </div>
                    <Link prefetch={false} href={href} className={styles.action}>{action} <ArrowUpRight /></Link>
                  </article>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
