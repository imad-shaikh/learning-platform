'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { QuizAnswers } from '@/features/assessment/quiz-answers'
import type { ReviewQuestion } from '@/content/questions/types'
import type { useQuizSession } from '@/features/assessment/use-quiz-session'
import styles from './assessment.module.css'

export function Assessment({
  questions, session, completionHeading = 'Check complete',
  anchorId, promptId, focusOnEntry = false, className, links, reference,
}: {
  questions: readonly Pick<ReviewQuestion, 'id'>[]
  session: ReturnType<typeof useQuizSession>
  completionHeading?: string
  anchorId?: string
  promptId?: string
  focusOnEntry?: boolean
  className?: string
  links?: ReactNode
  reference?: ReactNode
}) {
  const id = useId()
  const questionHeadingId = promptId ?? `${id}-question`
  const {
    hydrated, question, selectedOption, submitted, result, attemptedCount, correctCount, incorrectCount,
    complete, questionNumber, reviewQuestionCount, lastQuestion, progressUnsaved, questionResults,
  } = session
  const headingRef = useRef<HTMLHeadingElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const entered = useRef(false)
  const focusIntent = useRef<'action' | 'heading' | null>(null)

  useEffect(() => {
    if (!hydrated) return
    const intent = focusIntent.current
    focusIntent.current = null
    if (intent === 'action') actionRef.current?.focus()
    if (intent === 'heading') headingRef.current?.focus()
    if (!entered.current && !intent && focusOnEntry && document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true })
    }
    entered.current = true
  }, [hydrated, question?.id, submitted, complete, focusOnEntry])

  const position = reviewQuestionCount
    ? `Review ${questionNumber} of ${reviewQuestionCount}`
    : `Question ${questionNumber} of ${questions.length}`
  const progress = `${attemptedCount} of ${questions.length} questions attempted · ${correctCount} correct · ${incorrectCount} incorrect.`

  function primaryAction() {
    if (submitted) {
      focusIntent.current = 'heading'
      session.nextQuestion()
    } else {
      focusIntent.current = 'action'
      session.submitAnswer()
    }
  }

  return (
    <section id={anchorId} tabIndex={anchorId ? -1 : undefined} data-assessment
      className={[styles.assessment, className].filter(Boolean).join(' ')} aria-labelledby={id}>
      <div className={styles.heading}>
        <h2 id={id}>Check your understanding</h2>
        {hydrated && <span className={styles.counter}>
          {reviewQuestionCount ? position : <>
            <span aria-hidden="true">{complete ? questions.length : questionNumber} / {questions.length}</span>
            <span className="sr-only">{complete ? 'Check complete' : position}</span>
          </>}
        </span>}
      </div>
      {!hydrated ? <p className="muted-note" role="status">Loading your assessment…</p> : <>
        <div className={styles.segments} role="img" aria-label={progress}>
          {questions.map(({ id }) => {
            const answer = questionResults[id]
            const tone = answer?.attempted ? (answer.correct ? 'correct' : 'incorrect') : undefined
            return <span key={id} data-tone={tone} data-current={id === question?.id || undefined} aria-hidden="true" />
          })}
        </div>
        {question && <>
          <h3 className={styles.prompt} ref={headingRef} id={questionHeadingId} tabIndex={-1}>{question.prompt}</h3>
          <QuizAnswers question={question} selectedOption={selectedOption} submitted={submitted}
            result={result} selectAnswer={session.selectAnswer} labelledBy={questionHeadingId} />
        </>}
        {complete && <>
          <h3 className={styles.prompt} ref={headingRef} id={questionHeadingId} tabIndex={-1}>{completionHeading}</h3>
          <p className={styles.result}>
            You answered {attemptedCount} of {questions.length} questions, with <strong>{correctCount} correct</strong> and {incorrectCount} to revisit.
          </p>
        </>}
        {(question || (complete && incorrectCount > 0) || links) && <div className={styles.actions}>
          {question && <button ref={actionRef} type="button" className="button button-primary"
            disabled={!selectedOption} onClick={primaryAction}>
            {submitted ? (lastQuestion ? 'See results' : 'Next question') : 'Check answer'}
          </button>}
          {complete && incorrectCount > 0 && <button type="button" className="button button-primary" onClick={() => {
            focusIntent.current = 'heading'
            session.reviewIncorrect()
          }}>Review incorrect answers</button>}
          {links}
        </div>}
        <p aria-live="polite" className={progressUnsaved ? 'muted-note' : undefined}>
          {progressUnsaved ? 'Browser storage is unavailable. Progress may be lost on refresh.' : null}
        </p>
        {reference}
      </>}
    </section>
  )
}
