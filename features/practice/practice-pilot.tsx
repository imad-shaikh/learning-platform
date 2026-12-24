'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { hasPracticeAnswer, type PracticeQuestion } from '@/content/questions/types'
import type { LearningModuleSummary } from '@/content/modules'
import { describePracticeAnswer, expectedPracticeAnswer, PracticeAnswerFields } from '@/features/assessment/practice-answer-fields'
import { lessonIsFinished, practiceEvidence, selectPracticeQuestions, type PracticeBlueprint } from '@/features/assessment/practice-session'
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

export function PracticePilot({ module, navigatorModules, bank, blueprint, references }: {
  module: LearningModuleSummary
  navigatorModules: LearningModuleSummary[]
  bank: PracticeQuestion[]
  blueprint: PracticeBlueprint
  references: PracticeReferences
}) {
  const session = usePracticeSession(module.id, bank, blueprint)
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
  const standardSize = selectPracticeQuestions(bank, progress, blueprint, 'standard').length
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
    <LearningHeader module={module} current="Practice" showReviewCount={false} />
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
            <header className={styles.intro}>
              <h1 tabIndex={-1} ref={heading}>Caching practice</h1>
            </header>
            <div className={styles.overview}>
              <div>
                <section className={styles.primary} aria-labelledby="primary-practice">
                  <h2 id="primary-practice">{progress.practicePassed ? 'Continue practicing' : 'Initial practice'}</h2>
                  <p>{progress.practicePassed ? standardSize + ' questions in this set.' :
                    `Check all ${blueprint.families.length} questions and get ${blueprint.passingScore} or more correct to complete Practice.`}</p>
                  <button type="button" className="button button-primary" disabled={!session.ready}
                    onClick={() => primaryDraft && !primaryDraft.finished ? session.resume() : session.start(primaryMode)}>
                    {primaryDraft && !primaryDraft.finished ? 'Resume practice' : progress.practicePassed ? 'Start practice' :
                      primaryDraft?.finished ? 'Try a new set' : 'Start practice'}
                  </button>
                  {primaryDraft?.finished && <button type="button" className={secondary} onClick={session.resume}>Last practice results</button>}
                </section>

                <section className={styles.modes} aria-label="Other practice modes">
                  <div className={styles.mode}>
                    <div><h2>Review missed</h2>{missed > 0 && <p>{missed} to revisit</p>}</div>
                    <button type="button" className={secondary} disabled={!session.ready || (!missed && !activeReview)} onClick={() => session.start('review')}>
                      {activeReview ? 'Resume review' : 'Review'}
                    </button>
                  </div>
                  <div className={styles.mode}>
                    <div><h2>Timed assessment</h2><p>{blueprint.timedSize} mixed questions. Feedback after submission.</p></div>
                    <div className={styles.actions}>
                      <label className={styles.duration}>Time limit
                        <select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
                          {[4, 6, 8, 10, 15].map((value) => <option key={value} value={value}>{value} min</option>)}
                        </select>
                      </label>
                      <button type="button" className={secondary} disabled={!session.ready} onClick={() => {
                        setNow(Date.now())
                        session.start('timed', minutes)
                      }}>Start timed</button>
                    </div>
                  </div>
                </section>
              </div>
              <aside className={styles.evidence} aria-label="Learning progress">
                <h2>Mastery estimate</h2>
                <p className={styles.metric}>{Math.round(100 * evidence.correct / evidence.families)}%</p>
                <p>{evidence.latest.size} of {evidence.families} families assessed</p>
                <details>
                  <summary>How it’s calculated</summary>
                  <p>The latest checked result per family earns one point if correct. Divide by all {evidence.families} families. Unassessed families earn no points. Practice completion uses the qualifying session score.</p>
                </details>
                <ul className={styles.status}>
                  <li>Learn {progress.learnComplete ? 'complete' : 'incomplete'}</li>
                  <li>Practice {progress.practicePassed ? 'complete' : 'incomplete'}</li>
                  {lessonIsFinished(progress, true) && <li>Lesson finished</li>}
                </ul>
                <Link className="text-link" prefetch={false} href={`/learn/${module.articleId}`}>Open lesson</Link>
                <details className={styles.history}>
                  <summary>Answer history</summary>
                  {progress.answerHistory?.length ? <ol>
                    {[...progress.answerHistory].reverse().filter(({ questionId }) => questionById.has(questionId)).map((entry, index) => {
                      const item = questionById.get(entry.questionId)!
                      return <li key={index}>
                        <strong>{item.title}</strong>
                        <span>{entry.correct ? 'Correct' : 'Incorrect'} · {new Date(entry.checkedAt).toLocaleString()}</span>
                        <details><summary>View answer</summary><p>{item.prompt}</p>
                          <p>{describePracticeAnswer(item, entry.answer)}</p></details>
                      </li>
                    })}
                  </ol> : <p>No saved answers yet.</p>}
                  <p className={styles.coverage}>{evidence.attempted} of {bank.length} questions attempted</p>
                </details>
              </aside>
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
                Caching practice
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
                {(missed > 0 || activeReview) && <button type="button" className={secondary} onClick={() => session.start('review')}>Review missed</button>}
                {draft.mode === 'qualifying' && !progress.practicePassed &&
                  <button type="button" className="button button-primary" onClick={() => session.start('qualifying')}>Try a new set</button>}
              </div>
              <ol className={styles.resultList}>
                {draft.queue.map((id) => {
                  const item = questionById.get(id)
                  if (!item) return null
                  const checked = draft.checked[id]
                  const answer = draft.answers[id]
                  return <li key={id}><details>
                    <summary>{item.title} <span>{checked === undefined ? 'Unanswered' : checked ? 'Correct' : 'Incorrect'}</span></summary>
                    <p className={styles.prompt}>{item.prompt}</p>
                    <QuestionContext question={item} />
                    {answer !== undefined && <p><strong>Your answer</strong> · {describePracticeAnswer(item, answer)}</p>}
                    <p><strong>Correct answer</strong> · {describePracticeAnswer(item, expectedPracticeAnswer(item))}</p>
                    <p className={styles.explanation}>{item.explanation}</p>
                  </details></li>
                })}
              </ol>
            </section> : question && <div className={styles.session}>
              <section className={styles.question} aria-labelledby="practice-question">
                <p className={styles.position}>{names[draft.mode]} · Question {draft.index + 1} of {draft.queue.length}</p>
                <h1 id="practice-question" tabIndex={-1} ref={heading}>{question.title}</h1>
                <p id="practice-prompt" className={styles.prompt}>{question.prompt}</p>
                <QuestionContext question={question} />
                <PracticeAnswerFields key={question.id} question={question} answer={draft.answers[question.id]}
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
                {!activeTimed && section && <PracticeReference compact key={question.id} section={section} note={currentReference?.note} />}
              </section>
              <aside className={styles.navigator} aria-label="Session progress">
                <p>{activeTimed ? draft.queue.filter((id) => {
                  const item = questionById.get(id)
                  return item && hasPracticeAnswer(item, draft.answers[id])
                }).length + ' answered' : checkedCount + ' checked'} of {draft.queue.length}</p>
                <div className={styles.steps}>
                  {draft.queue.map((id, index) => {
                    const checked = draft.checked[id]
                    const item = questionById.get(id)
                    const mark = checked === undefined ? item && hasPracticeAnswer(item, draft.answers[id]) ? 'Answered' : 'Unanswered' : checked ? 'Correct' : 'Incorrect'
                    return <button type="button" key={id} aria-current={index === draft.index ? 'step' : undefined}
                      aria-label={`Question ${index + 1}, ${mark.toLowerCase()}`} data-mark={mark}
                      onClick={() => session.move(index)}>{index + 1}</button>
                  })}
                </div>
                {activeTimed && <button type="button" className="button button-primary" onClick={() => {
                  if (window.confirm('Submit the timed assessment and view feedback?')) session.finish()
                }}>Submit assessment</button>}
              </aside>
            </div>}
          </>}
        </div>
      </div>
    </main>
  </div>
}
