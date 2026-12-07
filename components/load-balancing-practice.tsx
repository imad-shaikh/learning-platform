'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { loadBalancingQuestions, gradeAnswer } from '@/content/questions/load-balancing'
import { emptyProgress, loadProgress, moduleIsComplete, saveProgress, type LoadBalancingProgress } from '@/lib/progress'
import { loadBalancingModule } from '@/lib/modules'

export function LoadBalancingPractice() {
  const [progress, setProgress] = useState<LoadBalancingProgress>(() => emptyProgress())
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const stored = loadProgress(window.localStorage)
    setProgress(stored)
    const firstUnanswered = loadBalancingQuestions.findIndex((question) => !stored.answeredQuestionIds.includes(question.id))
    setQuestionIndex(firstUnanswered === -1 ? 0 : firstUnanswered)
  }, [])

  const question = loadBalancingQuestions[questionIndex]
  const result = useMemo(() => selectedOption && submitted ? gradeAnswer(question, selectedOption) : null, [question, selectedOption, submitted])
  const complete = moduleIsComplete(progress, loadBalancingQuestions.length)

  const submitAnswer = () => {
    if (!selectedOption) return
    const nextProgress = progress.answeredQuestionIds.includes(question.id)
      ? progress
      : { ...progress, answeredQuestionIds: [...progress.answeredQuestionIds, question.id] }
    setProgress(nextProgress)
    saveProgress(nextProgress, window.localStorage)
    setSubmitted(true)
  }

  const nextQuestion = () => {
    setQuestionIndex((current) => (current + 1) % loadBalancingQuestions.length)
    setSelectedOption(null)
    setSubmitted(false)
  }

  return (
    <section className="practice-main module-practice" aria-labelledby="practice-title">
      <div className="practice-topline"><span className="eyebrow">Question {String(questionIndex + 1).padStart(2, '0')} / {loadBalancingQuestions.length}</span><span className="muted-label">Load balancing</span></div>
      <h2 id="practice-title">{question.prompt}</h2>
      <p className="practice-prompt">Choose the explanation that best captures the system responsibility.</p>
      <div className="answer-list">{question.options.map((option) => <button key={option.id} type="button" className={`answer-option ${selectedOption === option.id ? 'answer-option-selected' : ''} ${submitted && option.id === question.correctOptionId ? 'answer-option-correct' : ''}`} onClick={() => !submitted && setSelectedOption(option.id)} disabled={submitted}><span className="answer-letter">{option.id.toUpperCase()}</span>{option.label}</button>)}</div>
      {result ? <div className={`answer-feedback ${result.correct ? 'answer-feedback-correct' : 'answer-feedback-incorrect'}`} role="status"><strong>{result.correct ? 'Correct.' : 'Not quite.'}</strong><span>{result.explanation}</span></div> : null}
      <div className="practice-actions"><button type="button" className="button button-primary" onClick={submitAnswer} disabled={!selectedOption || submitted}>Check answer</button>{submitted ? <button type="button" className="button button-secondary" onClick={nextQuestion}>Next question</button> : null}<Link href={`/learn/${loadBalancingModule.articleId}`} className="button button-secondary">Read the lesson</Link><Link href={loadBalancingModule.simulationHref} className="text-link">Open simulation <span aria-hidden="true">↗</span></Link></div>
      <p className="muted-note">{progress.answeredQuestionIds.length} of {loadBalancingQuestions.length} questions answered locally.{complete ? ' Module complete — keep experimenting in the playground.' : ''}</p>
    </section>
  )
}
