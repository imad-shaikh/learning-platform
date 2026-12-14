'use client'

import { useState } from 'react'
import styles from './inline-question.module.css'

export function InlineQuestion({ prompt, options, answer, explanation, onAnswer }: {
  prompt: string
  options: readonly string[]
  answer: string
  explanation: string
  onAnswer?: (answer: string) => void
}) {
  const [selected, setSelected] = useState<string>()
  const outcome = selected === undefined ? undefined : selected === answer ? 'correct' : 'incorrect'
  return (
    <fieldset className={styles.question}>
      <legend><span className={styles.label}>Question</span>{prompt}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <button type="button" key={option} aria-pressed={option === selected}
            data-outcome={option === selected ? outcome : undefined}
            onClick={() => { setSelected(option); onAnswer?.(option) }}>{option}</button>
        ))}
      </div>
      <p className={styles.feedback} role="status" data-outcome={outcome}>
        {outcome && <><strong>{outcome === 'correct' ? 'Correct.' : 'Incorrect.'}</strong> {explanation}</>}
      </p>
    </fieldset>
  )
}
