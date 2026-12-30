'use client'

import { useRef, useState } from 'react'
import { gradePracticeAnswer, hasPracticeAnswer, type PracticeQuestion } from '@/content/questions/types'
import { PracticeAnswerFields } from '@/features/assessment/practice-answer-fields'
import styles from './preview.module.css'

const guard = 'if key absent: return MISS'
const mark = 'mark_mru(key)'
const value = 'return value(key)'

export const lruGetPractice = {
  id: 'preview-lru-get-order',
  family: 'preview-lru-get',
  kind: 'order',
  title: 'Order the body of get(key)',
  prompt: 'A full cache holds D, E, F from least to most recent. It receives get(X), get(D), then put(G). Order three lines for get(key). Use MISS for an absent key.',
  tokens: [value, 'if key absent: return 0', mark, guard, 'leave order unchanged'],
  positions: ['Line 1', 'Line 2', 'Line 3'],
  expected: [guard, mark, value],
  explanation: 'The guard returns MISS for X without changing the cache. The hit on D makes D most recent before returning its value. E is then least recent, so put(G) evicts E.',
} satisfies PracticeQuestion

export function LruGetPractice() {
  const [answer, setAnswer] = useState<string[]>([])
  const [checked, setChecked] = useState<boolean>()
  const fields = useRef<HTMLDivElement>(null)

  return (
    <div className={styles.practice}>
      <h2 id="practice-heading">{lruGetPractice.title}</h2>
      <p id="practice-prompt">{lruGetPractice.prompt}</p>
      <p className={styles.hint}>Select lines in execution order. Select a filled slot to remove its line.</p>
      <div className={styles.practiceFields} ref={fields} tabIndex={-1}>
        <PracticeAnswerFields question={lruGetPractice} answer={answer} checked={checked}
          onAnswer={(next) => { if (Array.isArray(next)) setAnswer(next) }} />
      </div>
      <div className={styles.actions}>
        {checked === undefined
          ? <button type="button" className="button button-primary" disabled={!hasPracticeAnswer(lruGetPractice, answer)}
              onClick={() => setChecked(gradePracticeAnswer(lruGetPractice, answer))}>Check answer</button>
          : <button type="button" className="button button-secondary" onClick={() => {
              setChecked(undefined)
              setAnswer([])
              fields.current?.focus()
            }}>Try again</button>}
      </div>
    </div>
  )
}
