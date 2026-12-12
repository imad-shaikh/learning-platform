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
}

export function InlineQuiz(props: Props) {
  const { module, lessonId, surface } = props
  const questions = useMemo(() => questionsForLesson(module, lessonId), [module, lessonId])
  if (!questions.length) return null
  const scope = `${surface}:${lessonId}`
  return <InlineQuizCard key={`${module.id}:${scope}`} module={module} questions={questions} scope={scope} />
}

function InlineQuizCard({ module, questions, scope }: {
  module: LearningModule
  questions: LearningModule['questions']
  scope: string
}) {
  const id = useId()
  const session = useQuizSession(module.id, questions, scope)
  const { hydrated, question, selectedOption, submitted, lastQuestion, progressUnsaved,
    questionNumber, attemptedCount, correctCount, incorrectCount, complete, result, selectAnswer } = session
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

  return (
    <section className={styles.check} aria-labelledby={id}>
      <h2 id={id}>Check your understanding</h2>
      {!hydrated ? <p className="muted-note">Loading your check…</p> : (
        <>
          {question && (
            <>
              <p className={styles.position}>Question {questionNumber} of {questions.length}</p>
              <h3 ref={questionHeading} tabIndex={-1}>{question.prompt}</h3>
              <QuizAnswers question={question} selectedOption={selectedOption} submitted={submitted} result={result} selectAnswer={selectAnswer} />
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
          <p className={styles.progress} aria-live="polite">
            {attemptedCount} of {questions.length} questions attempted · {correctCount} correct · {incorrectCount} incorrect.
          </p>
          {progressUnsaved && <p className="muted-note" role="status">Browser storage is unavailable. Progress may be lost on refresh.</p>}
        </>
      )}
    </section>
  )
}
