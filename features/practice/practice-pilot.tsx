'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { hasPracticeAnswer, type PracticeAnswer, type PracticeQuestion } from '@/content/questions/types'
import type { LearningModuleSummary } from '@/content/modules'
import { describePracticeAnswer, expectedPracticeAnswer, PracticeAnswerFields } from '@/features/assessment/practice-answer-fields'
import { practiceEvidence, type PracticeBlueprint } from '@/features/assessment/practice-session'
import { usePracticeSession } from '@/features/assessment/use-practice-session'
import { LearningHeader } from '@/features/learning-navigation/module-context-nav'
import { ModuleContentNavigator } from '@/features/learning-navigation/module-content-navigator'
import { PracticeReference, type PracticeReferences } from './practice-reference'
import workspace from './practice-workspace.module.css'
import styles from './practice-pilot.module.css'

const names = {
  qualifying: 'Practice',
  standard: 'Practice',
  review: 'Review missed',
  timed: 'Timed assessment',
}

const secondary = 'button button-secondary'
const cancelPrompt = 'Cancel the timed assessment? Unsubmitted answers will be discarded.'

function QuestionContext({ question }: { question: PracticeQuestion }) {
  return <>
    {question.facts && <dl className={styles.facts}>
      {question.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>}
    {question.workload && <p className={styles.workload}>Requests <code>{question.workload.join(' → ')}</code></p>}
  </>
}

function AnswerReview({ question, answer, correct, checkedAt }: {
  question: PracticeQuestion
  answer?: PracticeAnswer
  correct?: boolean
  checkedAt?: number
}) {
  const selected = answer === undefined ? '' : describePracticeAnswer(question, answer)
  const expected = describePracticeAnswer(question, expectedPracticeAnswer(question))
  const outcome = correct === undefined ? 'unanswered' : correct ? 'correct' : 'incorrect'
  const matches = selected === expected
  return <li>
    <details className={styles.reviewEntry}>
      <summary>
        <span>{question.prompt}</span>
        <span className={styles.outcome} data-outcome={outcome}>
          {correct === undefined ? 'Unanswered' : correct ? 'Correct' : 'Incorrect'}
        </span>
      </summary>
      <QuestionContext question={question} />
      <dl className={styles.reviewAnswers}>
        {selected && <div data-outcome={outcome}>
          <dt>{matches ? 'Your answer · Correct answer' : 'Your answer'}</dt><dd>{selected}</dd>
        </div>}
        {!matches && <div data-outcome="correct"><dt>Correct answer</dt><dd>{expected}</dd></div>}
      </dl>
      <p className={styles.explanation}>{question.explanation}</p>
      {checkedAt !== undefined && <p className={styles.reviewDate}>
        {new Date(checkedAt).toLocaleString()}
      </p>}
    </details>
  </li>
}

export function PracticePilot({ module, navigatorModules, bank, blueprint, references, assessmentId, title = `${module.title} practice`, switcher, featuredQuestion }: {
  module: LearningModuleSummary
  navigatorModules: LearningModuleSummary[]
  bank: PracticeQuestion[]
  blueprint: PracticeBlueprint
  references: PracticeReferences
  // Storage scope for this assessment. Defaults to the module id; a per-lesson bank passes its lesson id so
  // each lesson keeps separate progress and a separate pass flag.
  assessmentId?: string
  title?: string
  // Shown on the overview only, so switching assessments cannot discard an open session.
  switcher?: ReactNode
  featuredQuestion?: { id: string; label: string }
}) {
  const session = usePracticeSession(module.id, bank, blueprint, assessmentId ?? module.id)
  const { progress, draft, deadline } = session
  const [minutes, setMinutes] = useState(8)
  const [now, setNow] = useState(0)
  const [pendingBack, setPendingBack] = useState(false)
  const backDialog = useRef<HTMLDialogElement>(null)
  const allowBack = useRef(false)
  const traversalDelta = useRef(-1)
  const finish = useRef(session.finish)
  finish.current = session.finish
  const exit = useRef(session.overview)
  exit.current = session.overview
  const heading = useRef<HTMLHeadingElement>(null)
  const overviewLink = useRef<HTMLAnchorElement>(null)
  const nextAction = useRef<HTMLButtonElement>(null)
  const priorLocation = useRef('')
  const priorChecked = useRef(false)
  const activeTimed = draft?.mode === 'timed' && !draft.finished
  const remaining = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0
  const questionById = new Map(bank.map((question) => [question.id, question]))
  const question = draft && questionById.get(draft.queue[draft.index])
  const activeIndex = draft?.index
  const activeId = draft?.id
  const finished = draft?.finished

  const location = activeId ? `${activeId}:${activeIndex}:${finished}` : ''
  const questionChecked = Boolean(draft && question && Object.hasOwn(draft.checked, question.id))
  useEffect(() => {
    if (location !== priorLocation.current) heading.current?.focus()
    else if (questionChecked && !priorChecked.current) nextAction.current?.focus()
    priorLocation.current = location
    priorChecked.current = questionChecked
  }, [location, questionChecked])

  useLayoutEffect(() => {
    if (!activeTimed || !deadline) return
    function tick() {
      const time = Date.now()
      setNow(time)
      if (deadline && time >= deadline) finish.current()
    }
    tick()
    const timer = window.setInterval(tick, 250)
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    const timedUrl = window.location.href
    const timedEntry = window.history.state
    const traverse = (event: PopStateEvent) => {
      if (allowBack.current) {
        allowBack.current = false
        exit.current()
        return
      }
      // Restore the timed entry before the app router handles the traversal.
      event.stopImmediatePropagation()
      window.history.pushState(timedEntry, '', timedUrl)
      traversalDelta.current = -1
      setPendingBack(true)
    }
    const navigation = (window as Window & {
      navigation?: EventTarget & { currentEntry?: { index: number } }
    }).navigation
    const interceptTraverse = (event: Event) => {
      const entry = event as Event & { navigationType?: string; destination?: { sameDocument: boolean; index: number } }
      if (allowBack.current || !entry.cancelable || entry.navigationType !== 'traverse' || !entry.destination?.sameDocument) return
      entry.preventDefault()
      traversalDelta.current = entry.destination.index - (navigation?.currentEntry?.index ?? entry.destination.index + 1)
      setPendingBack(true)
    }
    navigation?.addEventListener('navigate', interceptTraverse)
    window.addEventListener('popstate', traverse, true)
    window.addEventListener('beforeunload', warn)
    return () => {
      window.clearInterval(timer)
      navigation?.removeEventListener('navigate', interceptTraverse)
      window.removeEventListener('popstate', traverse, true)
      window.removeEventListener('beforeunload', warn)
    }
  }, [activeTimed, deadline])

  useEffect(() => {
    if (activeTimed && pendingBack) backDialog.current?.showModal()
    else if (!activeTimed && pendingBack) setPendingBack(false)
  }, [activeTimed, pendingBack])

  function confirmNavigation(event: MouseEvent<HTMLDivElement>) {
    if (!activeTimed || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!anchor || anchor === overviewLink.current || anchor.getAttribute('target') === '_blank') return
    if (!window.confirm(cancelPrompt)) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    session.overview()
  }

  const evidence = practiceEvidence(bank, progress)
  const missed = [...evidence.latest.values()].filter(({ correct }) => !correct).length
  const history = (progress.answerHistory ?? []).filter(({ questionId }) => questionById.has(questionId)).reverse()
  const repeatPractice = progress.practicePassed && (draft?.mode === 'qualifying' || draft?.mode === 'standard')
  const score = draft?.queue.filter((id) => draft.checked[id] === true).length ?? 0
  const checkedCount = Object.keys(draft?.checked ?? {}).length
  const primaryDraft = session.savedDraft
  const activeReview = session.savedReview && !session.savedReview.finished
  const primaryMode = progress.practicePassed ? 'standard' : 'qualifying'
  const currentReference = question && references.questions[question.id]
  const section = currentReference && references.sections[currentReference.section]
  const visibleDraft = draft && (draft.finished || question)
  const nextIndex = draft && (draft.index < draft.queue.length - 1 ? draft.index + 1 :
    !activeTimed ? draft.queue.findIndex((id) => !Object.hasOwn(draft.checked, id)) : -1)


  return <div className="page-shell" onClickCapture={confirmNavigation}>
    <LearningHeader module={module} current="Practice" lessonId={assessmentId} showReviewCount={false} />
    {activeTimed && pendingBack && <dialog ref={backDialog} className={styles.confirm} aria-labelledby="timed-back-title"
      onCancel={() => setPendingBack(false)}>
      <h2 id="timed-back-title">Cancel timed assessment?</h2>
      <p>Unsubmitted answers will be discarded.</p>
      <div className={styles.actions}>
        <button type="button" className={secondary} onClick={() => setPendingBack(false)}>Keep working</button>
        <button type="button" className="button button-primary" onClick={() => {
          allowBack.current = true
          setPendingBack(false)
          window.history.go(traversalDelta.current)
        }}>Discard and leave</button>
      </div>
    </dialog>}
    <main className={workspace.page}>
      <div className={workspace.layout}>
        <ModuleContentNavigator modules={navigatorModules} currentModuleId={module.id} kind="practice" compact />
        <div className={styles.column}>
          {session.unsaved && <p role="status" className={styles.notice}>Browser storage is unavailable. Progress is kept only while this page is open.</p>}
          {!visibleDraft ? <>
            {switcher}
            <header className={styles.intro}>
              <h1 tabIndex={-1} ref={heading}>{title}</h1>
            </header>
            <div className={styles.overview}>
              <div>
                <section className={styles.primary} aria-label="Practice">
                  <p className={progress.practicePassed ? styles.complete : undefined}>
                    {progress.practicePassed ? 'Practice complete' :
                      `Check all ${blueprint.families.length} questions. Get ${blueprint.passingScore} or more correct to pass.`}
                  </p>
                  <div className={styles.actions}>
                    <button type="button" className="button button-primary" disabled={!session.ready}
                      onClick={() => primaryDraft && !primaryDraft.finished ? session.resume() : session.start(primaryMode)}>
                      {primaryDraft && !primaryDraft.finished ? 'Resume practice' : progress.practicePassed ? 'Practice again' :
                        primaryDraft?.finished ? 'Try a new set' : 'Start practice'}
                    </button>
                    {primaryDraft?.finished && <button type="button" className={secondary} onClick={session.resume}>Last practice results</button>}
                  </div>
                </section>

                <section className={styles.modes} aria-label="Other practice modes">
                  {featuredQuestion && <button type="button" id={featuredQuestion.id} className={secondary}
                    disabled={!session.ready} onClick={() => session.startQuestion(featuredQuestion.id)}>{featuredQuestion.label}</button>}
                  <button type="button" className={secondary} disabled={!session.ready || (!missed && !activeReview)} onClick={() => session.start('review')}>
                    {activeReview ? 'Resume review' : 'Review missed'}
                  </button>
                  <div className={styles.actions}>
                    <button type="button" className={secondary} disabled={!session.ready} onClick={() => {
                      setNow(Date.now())
                      session.start('timed', minutes)
                    }}>Start timed assessment</button>
                    <select className={styles.duration} aria-label="Time limit" value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
                      {[4, 6, 8, 10, 15].map((value) => <option key={value} value={value}>{value} min</option>)}
                    </select>
                  </div>
                </section>
              </div>
              <aside className={styles.evidence} aria-label="Mastery estimate">
                <div className={styles.evidenceHeading}>
                  <h2>Mastery estimate</h2>
                  <details className={styles.info} onKeyDown={(event) => {
                    if (event.key === 'Escape' && event.currentTarget.open) {
                      event.currentTarget.open = false
                      event.currentTarget.querySelector('summary')?.focus()
                    }
                  }}>
                    <summary aria-label="How mastery is estimated">
                      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                        <circle cx="10" cy="10" r="8" /><path d="M10 9v5m0-8h.01" strokeLinecap="round" />
                      </svg>
                    </summary>
                    <p>The latest answer in each family earns one point if correct. Divide by all {evidence.families} families.</p>
                  </details>
                </div>
                <p className={styles.metric}>{Math.round(100 * evidence.correct / evidence.families)}%</p>
                <p>{evidence.latest.size} of {evidence.families} families assessed</p>
              </aside>
              <details className={styles.history} aria-label="Answer history">
                <summary>Answer history</summary>
                {history.length ? <ol className={styles.resultList}>
                  {history.map((entry, index) => <AnswerReview key={index} question={questionById.get(entry.questionId)!}
                    answer={entry.answer} correct={entry.correct} checkedAt={entry.checkedAt} />)}
                </ol> : <p>No saved answers yet.</p>}
              </details>
            </div>
          </> : <>
            <div className={styles.sessionTop}>
              <Link ref={overviewLink} href={module.practiceHref} prefetch={false} className={styles.back} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                if (!activeTimed || window.confirm(cancelPrompt)) session.overview()
              }}>
                <svg className="control-icon" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor"
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m7 4-4 4 4 4M3 8h10" />
                </svg>
                {title}
              </Link>
              {activeTimed && <span role="timer" className={styles.timer} aria-label="Time remaining">
                {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
              </span>}
            </div>
            {draft.finished ? <section className={styles.results}>
              <h1 tabIndex={-1} ref={heading}>{names[draft.mode]} results</h1>
              <p className={styles.metric}>{score} / {draft.queue.length} correct</p>
              {draft.mode === 'qualifying' && <p>{score >= blueprint.passingScore ? 'Practice complete.' :
                `Get at least ${blueprint.passingScore} correct to complete Practice.`}</p>}
              <div className={styles.actions}>
                {repeatPractice && <button type="button" className="button button-primary" onClick={() => session.start('standard')}>Practice again</button>}
                {(missed > 0 || activeReview) && <button type="button" className={secondary} onClick={() => session.start('review')}>Review missed</button>}
                {draft.mode === 'qualifying' && !progress.practicePassed &&
                  <button type="button" className="button button-primary" onClick={() => session.start('qualifying')}>Try a new set</button>}
              </div>
              <ol className={styles.resultList}>
                {draft.queue.map((id) => {
                  const item = questionById.get(id)
                  if (!item) return null
                  return <AnswerReview key={id} question={item} answer={draft.answers[id]} correct={draft.checked[id]} />
                })}
              </ol>
            </section> : question && <div className={styles.session}>
              <nav className={styles.navigator} aria-label="Questions">
                <div className={styles.steps} data-short={draft.queue.length <= 6}>
                  {draft.queue.map((id, index) => {
                    const checked = draft.checked[id]
                    const item = questionById.get(id)
                    const answered = item && hasPracticeAnswer(item, draft.answers[id])
                    const mark = checked === undefined ? answered ? 'Answered' : 'Unanswered' : checked ? 'Correct' : 'Incorrect'
                    return <button type="button" key={id} aria-current={index === draft.index ? 'step' : undefined}
                      aria-label={`Question ${index + 1}, ${mark.toLowerCase()}`} data-mark={mark}
                      onClick={() => session.move(index)}>
                      {index + 1}
                    </button>
                  })}
                </div>
              </nav>
              <section key={question.id} className={styles.question} aria-labelledby="practice-prompt">
                <h1 id="practice-prompt" tabIndex={-1} ref={heading} className={styles.questionPrompt}>{question.prompt}</h1>
                <QuestionContext question={question} />
                <PracticeAnswerFields question={question} answer={draft.answers[question.id]}
                  checked={draft.checked[question.id]} onAnswer={(answer) => session.answer(question.id, answer)} />
                <div className={styles.questionActions}>
                  <button type="button" className={secondary} disabled={draft.index === 0}
                    onClick={() => session.move(draft.index - 1)}>Previous</button>
                  {!activeTimed && !questionChecked ? <button type="button" className="button button-primary"
                    disabled={!hasPracticeAnswer(question, draft.answers[question.id])} onClick={session.check}>Check answer</button> :
                    !activeTimed && checkedCount === draft.queue.length ? <button type="button" className="button button-primary"
                      ref={nextAction} onClick={session.finish}>View results</button> :
                      <button ref={nextAction} type="button" className="button button-primary"
                        disabled={nextIndex === undefined || nextIndex < 0} onClick={() => nextIndex !== undefined && session.move(nextIndex)}>
                        Next question
                      </button>}
                </div>
                {activeTimed ? <div className={styles.submit}>
                  <button type="button" className={secondary} onClick={() => {
                    if (window.confirm('Submit the timed assessment and view feedback?')) session.finish()
                  }}>Submit assessment</button>
                </div> : section && <PracticeReference compact section={section} note={currentReference?.note} />}
              </section>
            </div>}
          </>}
        </div>
      </div>
    </main>
  </div>
}
