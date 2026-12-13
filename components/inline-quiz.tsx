'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useRef } from 'react'
import { QuizAnswers } from '@/components/quiz-answers'
import { questionsForLesson, type LearningModule } from '@/lib/modules'
import { useQuizSession } from '@/lib/use-quiz-session'
import styles from './inline-quiz.module.css'

type Props = {
  module: LearningModule
  lessonId: LearningModule['articleId']
  surface: 'lesson' | 'visualizer'
  anchorId?: string
}

export function InlineQuiz(props: Props) {
  const { module, lessonId, surface, anchorId } = props
  const questions = useMemo(() => questionsForLesson(module, lessonId), [module, lessonId])
  if (!questions.length) return null
  const scope = `${surface}:${lessonId}`
  return <InlineQuizCard key={`${module.id}:${scope}`} module={module} questions={questions} scope={scope} compact={surface === 'lesson'} anchorId={anchorId} />
}

function InlineQuizCard({ module, questions, scope, compact, anchorId }: {
  module: LearningModule
  questions: LearningModule['questions']
  scope: string
  compact: boolean
  anchorId?: string
}) {
  const id = useId()
  const session = useQuizSession(module.id, questions, scope)
  const { hydrated, question, selectedOption, submitted, lastQuestion, progressUnsaved,
    questionNumber, attemptedCount, correctCount, incorrectCount, complete, result, selectAnswer, questionResults, reviewQuestionCount } = session
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const nextAction = useRef<HTMLButtonElement>(null)
  const focusOnAdvance = useRef(false)

  useEffect(() => {
    if (focusOnAdvance.current) {
      questionHeading.current?.focus()
      focusOnAdvance.current = false
    }
  }, [question?.id, complete])

  useEffect(() => {
    if (submitted) nextAction.current?.focus()
  }, [submitted])

  function advance(move: () => void) {
    focusOnAdvance.current = true
    move()
  }

  const progressText = `${attemptedCount} of ${questions.length} questions attempted · ${correctCount} correct · ${incorrectCount} incorrect.`

  return (
    <section id={anchorId} tabIndex={anchorId ? -1 : undefined} className={`${styles.check} ${compact ? styles.compact : ''}`} aria-labelledby={id}>
      <div className={styles.heading}>
        <h2 id={id}>Check your understanding</h2>
        {compact && hydrated && <span className={styles.counter}>
          <span aria-hidden="true">{complete ? questions.length : questionNumber} / {reviewQuestionCount ?? questions.length}</span>
          <span className="sr-only">{complete ? 'Check complete' : `Question ${questionNumber} of ${reviewQuestionCount ?? questions.length}`}</span>
        </span>}
      </div>
      {!hydrated ? <p className="muted-note">Loading your check…</p> : (
        <>
          {compact && <div className={styles.segments} role="img" aria-label={progressText}>
            {questions.map(({ id }) => {
              const answer = questionResults[id]
              const tone = answer?.attempted ? (answer.correct ? 'correct' : 'incorrect') : undefined
              return <span key={id} data-tone={tone} data-current={id === question?.id || undefined} aria-hidden="true" />
            })}
          </div>}
          {question && (
            <>
              {!compact && <p className={styles.position}>Question {questionNumber} of {questions.length}</p>}
              <h3 ref={questionHeading} tabIndex={-1}>{question.prompt}</h3>
              <QuizAnswers question={question} selectedOption={selectedOption} submitted={submitted} result={result} selectAnswer={selectAnswer} outcomeMarks={compact} />
            </>
          )}
          {complete && <h3 ref={questionHeading} tabIndex={-1}>Check complete</h3>}
          <div className={styles.actions}>
            {question && (submitted ? (
              <button ref={nextAction} type="button" className="button button-primary" onClick={() => advance(session.nextQuestion)}>
                {lastQuestion ? 'See results' : 'Next question'}
              </button>
            ) : (
              <button type="button" className="button button-primary" onClick={session.submitAnswer} disabled={!selectedOption}>
                Check answer
              </button>
            ))}
            {complete && incorrectCount > 0 && (
              <button type="button" className="button button-secondary" onClick={() => advance(session.reviewIncorrect)}>
                Review incorrect answers
              </button>
            )}
            <Link href={module.practiceHref} className="text-link">Continue in Practice</Link>
          </div>
          {!compact && <p className={styles.progress} aria-live="polite">{progressText}</p>}
          {progressUnsaved && <p className="muted-note" role="status">Browser storage is unavailable. Progress may be lost on refresh.</p>}
        </>
      )}
    </section>
  )
}
