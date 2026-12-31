'use client'

import { useState } from 'react'
import styles from './inline-question.module.css'

export function InlineQuestion({ prompt, options, answer, explanation, onAnswer, kind = "Question" }: {
  prompt: string
  options: readonly string[]
  answer: string
  explanation: string
  kind?: "Question" | "Consider"
  onAnswer?: (answer: string) => void
}) {
  const [selected, setSelected] = useState<string>()
  const outcome = selected === undefined ? undefined : selected === answer ? 'correct' : 'incorrect'
  return (
    <fieldset className={styles.question} data-kind={kind}>
      <legend><span className={styles.label}>{kind}</span>{prompt}</legend>
      <div className={styles.optionsFrame}>
        <div className={styles.options} data-option-count={options.length}>
          {options.map((option) => (
            <button type="button" key={option} aria-pressed={option === selected}
              data-outcome={option === selected ? outcome : undefined}
              onClick={() => { setSelected(option); onAnswer?.(option) }}>{option}</button>
          ))}
        </div>
      </div>
      <p className={styles.feedback} role="status" data-outcome={outcome}>
        {outcome && <><strong>{outcome === 'correct' ? 'Correct.' : 'Incorrect.'}</strong> {explanation}</>}
      </p>
    </fieldset>
  )
}
