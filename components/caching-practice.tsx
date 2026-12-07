'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { cachingModule } from '@/lib/modules'
import { cachingQuestions, gradeCachingAnswer } from '@/content/questions/caching'
import { loadModuleProgress, saveModuleProgress, type ModuleProgress } from '@/lib/progress'

export function CachingPractice() {
  const [progress, setProgress] = useState<ModuleProgress>(() => ({ answeredQuestionIds: [], challengeComplete: false }))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => setProgress(loadModuleProgress('caching', window.localStorage)), [])

  const question = cachingQuestions[questionIndex]
  const result = useMemo(() => selectedOption && submitted ? gradeCachingAnswer(question, selectedOption) : null, [question, selectedOption, submitted])
  const complete = progress.answeredQuestionIds.length >= cachingQuestions.length

  const submitAnswer = () => {
    if (!selectedOption) return
    const current = progress.answeredQuestionIds.includes(question.id) ? progress.answeredQuestionIds : [...progress.answeredQuestionIds, question.id]
    const next = { ...progress, answeredQuestionIds: current }
    setProgress(next)
    saveModuleProgress('caching', next, window.localStorage)
    setSubmitted(true)
  }

  const nextQuestion = () => {
    setQuestionIndex((current) => (current + 1) % cachingQuestions.length)
    setSelectedOption(null)
    setSubmitted(false)
  }

  return (
    <section className="practice-main module-practice" aria-labelledby="practice-title">
      <div className="practice-topline"><span className="eyebrow">Question {String(questionIndex + 1).padStart(2, '0')} / {cachingQuestions.length}</span><span className="muted-label">Caching</span></div>
      <h2 id="practice-title">{question.prompt}</h2>
      <p className="practice-prompt">Choose the explanation that best captures the tradeoff.</p>
      <div className="answer-list">{question.options.map((option) => <button key={option.id} type="button" className={`answer-option ${selectedOption === option.id ? 'answer-option-selected' : ''} ${submitted && option.id === question.correctOptionId ? 'answer-option-correct' : ''}`} onClick={() => !submitted && setSelectedOption(option.id)} disabled={submitted}><span className="answer-letter">{option.id.toUpperCase()}</span>{option.label}</button>)}</div>
      {result ? <div className={`answer-feedback ${result.correct ? 'answer-feedback-correct' : 'answer-feedback-incorrect'}`} role="status"><strong>{result.correct ? 'Correct.' : 'Not quite.'}</strong><span>{result.explanation}</span></div> : null}
      <div className="practice-actions"><button type="button" className="button button-primary" onClick={submitAnswer} disabled={!selectedOption || submitted}>Check answer</button>{submitted ? <button type="button" className="button button-secondary" onClick={nextQuestion}>Next question</button> : null}<Link href={`/learn/${cachingModule.articleId}`} className="button button-secondary">Read the lesson</Link><Link href={cachingModule.simulationHref} className="text-link">Open simulation <span aria-hidden="true">↗</span></Link></div>
      <p className="muted-note">{progress.answeredQuestionIds.length} of {cachingQuestions.length} questions answered locally.{complete ? ' Module review complete — keep experimenting in the simulator.' : ''}</p>
    </section>
  )
}
