'use client'

import { ArrowUpRight } from '@/components/control-icons'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { gradeAnswer } from '@/content/questions/types'
import {
  allQuestionsAttempted,
  attemptedQuestionCount,
  correctQuestionCount,
  emptyProgress,
  incorrectQuestionIds,
  isQuestionAttempted,
  loadModuleProgress,
  recordQuestionResult,
  saveModuleProgress,
  type ModuleProgress,
} from '@/lib/progress'
import type { LearningModule } from '@/lib/modules'

interface ReviewQuizProps {
  module: LearningModule
  supportingCopy: string
}

export function ReviewQuiz({ module, supportingCopy }: ReviewQuizProps) {
  const questions = module.questions
  const [progress, setProgress] = useState<ModuleProgress>(() => emptyProgress())
  const [questionId, setQuestionId] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [reviewQueue, setReviewQueue] = useState<string[] | null>(null)
  const [reviewPosition, setReviewPosition] = useState(0)
  const [hydrated, setHydrated] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const stored = loadModuleProgress(module.id, window.localStorage)
    const firstUnanswered = questions.find((question) => !isQuestionAttempted(stored, question.id))
    setProgress(stored)
    setQuestionId(firstUnanswered?.id ?? null)
    setReviewQueue(null)
    setReviewPosition(0)
    setHydrated(true)
  }, [module.id, questions])

  useEffect(() => {
    if (hydrated) headingRef.current?.focus()
  }, [hydrated, questionId])

  const question = questionId ? questions.find((item) => item.id === questionId) : undefined
  const result = useMemo(
    () => question && selectedOption && submitted ? gradeAnswer(question, selectedOption) : null,
    [question, selectedOption, submitted],
  )
  const attemptedCount = attemptedQuestionCount(progress)
  const correctCount = correctQuestionCount(progress)
  const incorrectCount = attemptedCount - correctCount
  const complete = hydrated && allQuestionsAttempted(progress, questions) && !question

  const clearAnswer = () => {
    setSelectedOption(null)
    setSubmitted(false)
  }

  const submitAnswer = () => {
    if (!question || !selectedOption) return
    const graded = gradeAnswer(question, selectedOption)
    const nextProgress = recordQuestionResult(progress, question.id, graded.correct)
    setProgress(nextProgress)
    saveModuleProgress(module.id, nextProgress, window.localStorage)
    setSubmitted(true)
  }

  const nextQuestion = () => {
    if (reviewQueue) {
      const nextId = reviewQueue[reviewPosition + 1]
      if (!nextId) {
        setReviewQueue(null)
        setReviewPosition(0)
        setQuestionId(null)
      } else {
        setReviewPosition((current) => current + 1)
        setQuestionId(nextId)
      }
    } else {
      const nextId = questions.find((item) => !isQuestionAttempted(progress, item.id))?.id ?? null
      setQuestionId(nextId)
    }
    clearAnswer()
  }

  const reviewIncorrect = () => {
    const queue = incorrectQuestionIds(progress).filter((id) => questions.some((item) => item.id === id))
    setReviewQueue(queue)
    setReviewPosition(0)
    setQuestionId(queue[0] ?? null)
    clearAnswer()
  }

  if (!hydrated) {
    return <section className="practice-main module-practice" aria-labelledby="practice-title"><p className="muted-note">Loading your review…</p></section>
  }

  if (complete) {
    return (
      <section className="practice-main module-practice review-complete" aria-labelledby="practice-title">
        <p className="practice-topline"><span>Review complete</span><span className="muted-label">{questions.length} questions</span></p>
        <h2 id="practice-title" ref={headingRef} tabIndex={-1}>You finished this question bank.</h2>
        <p className="practice-prompt">You answered {attemptedCount} of {questions.length} questions, with {correctCount} correct and {incorrectCount} to revisit.</p>
        <div className="review-summary" aria-label="Review result"><strong>{correctCount} correct</strong><span>{incorrectCount} incorrect</span></div>
        <div className="practice-actions">
          {incorrectCount > 0 ? <button type="button" className="button button-primary" onClick={reviewIncorrect}>Review incorrect answers</button> : null}
          <Link href={`/learn/${module.articleId}`} className="button button-secondary">Read the lesson</Link>
          {module.simulationHref ? <Link href={module.simulationHref} className="text-link">Open simulation <ArrowUpRight /></Link> : null}
        </div>
        <p className="muted-note" aria-live="polite">Progress stays in this browser.</p>
      </section>
    )
  }

  if (!question) return null

  const companion = module.companionLesson
  const companionQuestion = companion && question.lessonId === companion.articleId
  const lessonId = companionQuestion ? companion.articleId : module.articleId
  const simulationHref = companionQuestion ? companion.simulationHref : module.simulationHref

  return (
    <section className="practice-main module-practice" aria-labelledby="practice-title">
      <div className="practice-topline"><span>Question {String((reviewQueue ? reviewPosition + 1 : questions.findIndex((item) => item.id === question.id) + 1)).padStart(2, '0')} / {questions.length}</span><span className="muted-label">{module.title}</span></div>
      <h2 id="practice-title" ref={headingRef} tabIndex={-1}>{question.prompt}</h2>
      <p className="practice-prompt">{supportingCopy}</p>
      <div className="answer-list">
        {question.options.map((option) => <button key={option.id} type="button" className={`answer-option ${selectedOption === option.id ? 'answer-option-selected' : ''} ${submitted && option.id === question.correctOptionId ? 'answer-option-correct' : ''}`} onClick={() => !submitted && setSelectedOption(option.id)} disabled={submitted}><span className="answer-letter">{option.id.toUpperCase()}</span>{option.label}</button>)}
      </div>
      {result ? <div className={`answer-feedback ${result.correct ? 'answer-feedback-correct' : 'answer-feedback-incorrect'}`} role="status"><strong>{result.correct ? 'Correct.' : 'Not quite.'}</strong><span>{result.explanation}</span></div> : null}
      <div className="practice-actions"><button type="button" className="button button-primary" onClick={submitAnswer} disabled={!selectedOption || submitted}>Check answer</button>{submitted ? <button type="button" className="button button-secondary" onClick={nextQuestion}>{(reviewQueue && reviewPosition === reviewQueue.length - 1) || (!reviewQueue && allQuestionsAttempted(progress, questions)) ? 'See results' : 'Next question'}</button> : null}<Link href={`/learn/${lessonId}`} className="button button-secondary">Read the lesson</Link>{simulationHref ? <Link href={simulationHref} className="text-link">Open simulation <ArrowUpRight /></Link> : null}</div>
      <p className="muted-note" aria-live="polite">{attemptedCount} of {questions.length} questions attempted · {correctCount} correct · {incorrectCount} incorrect.</p>
    </section>
  )
}
