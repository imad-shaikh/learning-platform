'use client'

import { useState } from 'react'
import { gradeAnswer, type ReviewQuestion } from '@/content/questions/types'
import styles from './home-stack.module.css'

const question: ReviewQuestion = {
  id: 'homepage-stack-pop',
  prompt: 'What is returned by stk.pop()?',
  options: [{ id: 'A', label: '3' }, { id: 'B', label: '9' }, { id: 'C', label: '12' }],
  correctOptionId: 'C',
  explanation: 'The most recently pushed value is removed first.',
}

export function StackQuestion() {
  const [answer, setAnswer] = useState<string>()
  const result = answer ? gradeAnswer(question, answer) : undefined

  return (
    <div className={`${styles.object} ${styles.interactive}`}>
      <p className={styles.question} id="homepage-stack-question">What is returned by <code>stk.pop()</code>?</p>
      <pre className={styles.code}><code>{'stk = [3, 7, 9]\nstk.append(12)\nstk.pop()'}</code></pre>
      <div className={styles.choices} role="group" aria-labelledby="homepage-stack-question">
        {question.options.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === answer}
            data-result={id === answer ? (result?.correct ? 'correct' : 'incorrect') : undefined}
            onClick={() => setAnswer(id)}
          >
            {id}. {label}
          </button>
        ))}
      </div>
      <p className={styles.feedback} role="status">
        {result && (
          <span key={result.correct ? 'correct' : 'incorrect'} className={styles.feedbackMessage}>
            {result.correct ? `Correct. ${result.explanation}` : 'Not quite. The most recent item is at the top of the stack. Try again.'}
          </span>
        )}
      </p>
    </div>
  )
}
