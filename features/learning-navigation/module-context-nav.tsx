import Link from 'next/link'
import type { ReactNode } from 'react'
import { SiteHeader } from '@/shared/site/site-header'
import { ModuleReviewCount } from '@/features/learning-navigation/module-review-count'
import type { LearningModuleSummary } from '@/content/modules'
import { getTopic, learnTopicHref } from '@/content/topics'
import styles from './module-context-nav.module.css'

const modeIcons = {
  Learn: 'M3 4h5l2 2 2-2h5v12h-5l-2 2-2-2H3zM10 6v12',
  Experiment: 'm6 3 11 7-11 7z',
  Practice: 'M4 4h12v12H4zM7 10l2 2 4-5',
}
type ModuleSurface = keyof typeof modeIcons

type Props = {
  module: LearningModuleSummary
  current: ModuleSurface
  lessonId?: string
  topicLink?: ReactNode
  showReviewCount?: boolean
}

export function LearningHeader(props: Props) {
  const { current } = props
  return (
    <div className={styles.chrome} data-learning-header>
      <SiteHeader active={current === 'Experiment' ? 'Playground' : current} reading={current === 'Learn'} />
      <ModuleContextNav {...props} />
    </div>
  )
}

function ModuleContextNav({ module, current, lessonId = module.articleId, topicLink, showReviewCount = true }: Props) {
  const companion = module.companionLesson
  const onCompanion = companion?.articleId === lessonId
  const practice = module.lessonPractice?.[lessonId]
  const title = onCompanion ? companion.title : module.title
  const topic = getTopic(module.topicSlugs[0])
  const links = {
    Learn: `/learn/${lessonId}`,
    Experiment: onCompanion ? companion.simulationHref : module.simulationHref,
    Practice: module.questionIds.length ? onCompanion ? companion.practiceHref : module.practiceHref : undefined,
  }

  return (
    <div className={styles.concept}>
      <div className={styles.name}>
        {topic && <span className={styles.topic}>{topicLink ?? <Link href={learnTopicHref(topic.slug)} prefetch={false}>{topic.label}</Link>}<span aria-hidden="true"> /</span></span>}
        <span className={styles.title} data-concept-title title={title}>{title}</span>
      </div>
      <nav className={styles.modes} aria-label={`${module.title} module navigation`}>
        {(Object.keys(modeIcons) as ModuleSurface[]).map((mode) => links[mode] && (
          <Link key={mode} href={links[mode]} prefetch={false} aria-current={mode === current ? 'page' : undefined}>
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d={modeIcons[mode]} /></svg>
            {mode}
          </Link>
        ))}
      </nav>
      <div className={styles.details}>
        {companion && (
          <Link className={styles.companion} prefetch={false} href={`/learn/${onCompanion ? module.articleId : companion.articleId}`}>
            {onCompanion ? 'BST lesson' : companion.label}
          </Link>
        )}
        {showReviewCount && <ModuleReviewCount key={lessonId} moduleId={practice?.assessmentId ?? module.id} questionIds={practice?.questionIds ?? module.questionIds} />}
      </div>
    </div>
  )
}
