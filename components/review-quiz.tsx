import { PracticeReference, type PracticeReferences } from '@/components/practice-reference'
import { QuizAnswers } from '@/components/quiz-answers'
import { ArrowUpRight } from '@/components/control-icons'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { useQuizSession } from '@/lib/use-quiz-session'
import type { LearningModule } from '@/lib/modules'
import styles from './review-quiz.module.css'

interface ReviewQuizProps {
  module: LearningModule
  references: PracticeReferences
  session: ReturnType<typeof useQuizSession>
}

export function ReviewQuiz({ module, references, session }: ReviewQuizProps) {
  const { questions } = module
  const {
    hydrated, question, selectedOption, submitted, result, attemptedCount,
    correctCount, incorrectCount, complete, questionNumber, reviewQuestionCount, lastQuestion, progressUnsaved,
    selectAnswer, submitAnswer, nextQuestion, reviewIncorrect,
  } = session
  const headingRef = useRef<HTMLHeadingElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const hasFocused = useRef(false)

  useEffect(() => {
    if (!hydrated) return
    headingRef.current?.focus({ preventScroll: !hasFocused.current })
    hasFocused.current = true
  }, [hydrated, question?.id])

  useEffect(() => {
    if (submitted) actionRef.current?.focus()
  }, [submitted])

  if (!hydrated) {
    return <section className={`module-practice ${styles.quiz}`} aria-label="Review questions"><p className="muted-note">Loading your review…</p></section>
  }

  if (complete) {
    return (
      <section className={`module-practice ${styles.quiz}`} aria-labelledby="practice-title">
        <p className={styles.position}>Review complete</p>
        <h2 id="practice-title" className={styles.prompt} ref={headingRef} tabIndex={-1}>You finished this question bank.</h2>
        <p>You answered {attemptedCount} of {questions.length} questions, with {correctCount} correct and {incorrectCount} to revisit.</p>
        <div className={styles.resultSummary} aria-label="Review result"><strong>{correctCount} correct</strong><span>{incorrectCount} incorrect</span></div>
        <div className={`practice-actions ${styles.actions}`}>
          {incorrectCount > 0 && <button type="button" className="button button-primary" onClick={reviewIncorrect}>Review incorrect answers</button>}
          <Link href={`/learn/${module.articleId}`} className="button button-secondary">Read the lesson</Link>
          {module.simulationHref && <Link href={module.simulationHref} className="text-link">Open simulation <ArrowUpRight /></Link>}
        </div>
        <p className="muted-note" aria-live="polite">{progressUnsaved ? 'Browser storage is unavailable. Progress may be lost on refresh.' : 'Progress stays in this browser.'}</p>
      </section>
    )
  }

  if (!question) return null

  const reference = references.questions[question.id]
  const section = reference && references.sections[reference.section]

  return (
    <section className={`module-practice ${styles.quiz}`} aria-labelledby="practice-title">
      <div className={styles.progress}>
        <p className={styles.position}>
          {reviewQuestionCount ? `Review ${questionNumber} of ${reviewQuestionCount}` : `Question ${questionNumber} of ${questions.length}`}
        </p>
        <progress aria-label="Question bank progress" max={questions.length} value={attemptedCount} />
      </div>
      <h2 id="practice-title" className={styles.prompt} ref={headingRef} tabIndex={-1}>{question.prompt}</h2>
      <QuizAnswers question={question} selectedOption={selectedOption} submitted={submitted} result={result} selectAnswer={selectAnswer} outcomeMarks />
      <div className={`practice-actions ${styles.actions}`}>
        <button ref={actionRef} type="button" className="button button-primary"
          onClick={submitted ? nextQuestion : submitAnswer} disabled={!selectedOption}>
          {submitted ? (lastQuestion ? 'See results' : 'Next question') : 'Check answer'}
        </button>
      </div>
      <p className="muted-note" aria-live="polite">{attemptedCount} of {questions.length} questions attempted · {correctCount} correct · {incorrectCount} incorrect.</p>
      {progressUnsaved && <p className="muted-note" role="status">Browser storage is unavailable. Progress may be lost on refresh.</p>}
      {section && <PracticeReference key={question.id} section={section} note={reference.note} />}
    </section>
  )
}
