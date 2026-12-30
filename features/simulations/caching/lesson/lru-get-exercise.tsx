'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import {
  checkLearn, learnCapacity, learnHitKey, learnInitial, learnInsertKey, learnInsertValue, learnMissKey, learnSlots,
} from './lru-get-fixture'
import styles from './lru-get-exercise.module.css'

const blankLines = learnSlots.map(() => null)

function CacheOrder({ entries }: { entries: typeof learnInitial }) {
  return (
    <ol className={styles.cacheOrder} aria-label="Cache entries, least to most recent">
      {entries.map(({ key, value }) => <li key={key}><strong>{key}</strong><span>{value}</span></li>)}
    </ol>
  )
}

export function LruGetExercise() {
  const [lines, setLines] = useState<(string | null)[]>(blankLines)
  const [active, setActive] = useState(0)
  const [result, setResult] = useState<ReturnType<typeof checkLearn>>(null)
  const slotButtons = useRef<(HTMLButtonElement | null)[]>([])
  const firstChoice = useRef<HTMLButtonElement>(null)
  const checkButton = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'choices' | 'check' | null>(null)

  useLayoutEffect(() => {
    if (pendingFocus.current === 'choices') firstChoice.current?.focus()
    if (pendingFocus.current === 'check') checkButton.current?.focus()
    pendingFocus.current = null
  }, [active, lines])

  function selectSlot(index: number) {
    if (index === active) {
      firstChoice.current?.focus()
      return
    }
    pendingFocus.current = 'choices'
    setActive(index)
  }

  function chooseLine(choice: string) {
    const next = lines.map((line, index) => index === active ? choice : line)
    const laterEmpty = next.findIndex((line, index) => index > active && line === null)
    const nextEmpty = laterEmpty === -1 ? next.indexOf(null) : laterEmpty
    pendingFocus.current = nextEmpty === -1 ? 'check' : 'choices'
    setLines(next)
    setResult(null)
    if (nextEmpty !== -1) setActive(nextEmpty)
  }

  function clearLine() {
    setLines((current) => current.map((line, index) => index === active ? null : line))
    setResult(null)
    slotButtons.current[active]?.focus()
  }

  const checked = result !== null
  const correct = checked && result.feedback.length === 0
  const bank = learnSlots[active]

  return (
    <section className={styles.exercise} aria-labelledby="lru-get-exercise">
      <h4 id="lru-get-exercise" tabIndex={-1}>Complete <code>get(key)</code></h4>
      <p>Pick a line for the active slot. Select a filled slot to edit it.</p>
      <div className={styles.learnGrid}>
        <div>
          <div className={styles.codeEditor} role="group" aria-label="Pseudocode for get(key)">
            <div className={styles.staticLine}><span aria-hidden="true">1</span><code>get(key):</code></div>
            <div className={styles.staticLine}><span aria-hidden="true">2</span><code className={styles.indent}>if key is absent:</code></div>
            {learnSlots.map(({ label, choices }, index) => {
              const choice = choices.find(({ id }) => id === lines[index])
              return (
                <div className={styles.editorLine} key={label}>
                  <span aria-hidden="true">{index + 3}</span>
                  <button type="button" className={`${styles.slot} ${index === 0 ? styles.branchIndent : styles.indent}`}
                    aria-pressed={active === index} data-empty={!choice}
                    aria-label={choice ? `${label}: ${choice.code}` : `${label}: empty`}
                    ref={(button) => { slotButtons.current[index] = button }}
                    onClick={() => selectSlot(index)}>
                    <code>{choice?.code ?? 'Choose a line'}</code>
                  </button>
                </div>
              )
            })}
          </div>
          <fieldset className={styles.bank}>
            <legend>{bank.label} options</legend>
            <div>
              {bank.choices.map(({ id, code }, index) =>
                <button key={id} type="button" className="button button-secondary" aria-pressed={lines[active] === id}
                  ref={index === 0 ? firstChoice : undefined} onClick={() => chooseLine(id)}><code>{code}</code></button>)}
              {lines[active] && <button type="button" className="button button-quiet"
                aria-label={`Clear ${bank.label.toLowerCase()}`} onClick={clearLine}>Clear line</button>}
            </div>
          </fieldset>
          <div className={styles.actions}>
            <button type="button" className="button button-primary" disabled={lines.includes(null)}
              ref={checkButton} onClick={() => setResult(checkLearn(lines))}>Check</button>
            <button type="button" className="button button-quiet" disabled={lines.every((line) => line === null) && active === 0}
              onClick={() => {
                setLines(blankLines)
                setActive(0)
                setResult(null)
                slotButtons.current[0]?.focus()
              }}>Reset</button>
          </div>
          <div className={styles.feedback} role="status" data-outcome={checked ? (correct ? 'correct' : 'incorrect') : undefined}>
            {result && (correct
              ? <p><strong>Correct.</strong> The miss leaves the cache alone. The hit refreshes A before returning its value, so inserting C evicts B.</p>
              : <><strong>Review your lines.</strong><ul>
                {result.feedback.map(({ line, message }) => <li key={line}><b>{line}.</b> {message}</li>)}
              </ul></>)}
          </div>
        </div>

        <section className={styles.trace} aria-labelledby="lru-get-trace">
          <h5 id="lru-get-trace">Cache trace</h5>
          <p>Capacity {learnCapacity}. Insertions into a full cache evict the least recent key.</p>
          <p>Run <code>get({learnHitKey})</code>, then <code>put({learnInsertKey})</code> with value {learnInsertValue}.</p>
          <div className={styles.recencyScale}><span>Least recent</span><span>Most recent</span></div>
          <div className={styles.frame}>
            <div><strong>Start</strong></div>
            <CacheOrder entries={learnInitial} />
          </div>
          {result && <>
            <div className={styles.frame}>
              <div><code>get({learnHitKey})</code><span>{result.hit}</span></div>
              <CacheOrder entries={result.afterHit} />
            </div>
            <div className={styles.frame}>
              <div><code>put({learnInsertKey})</code><span>Evicts {result.evicted}</span></div>
              <CacheOrder entries={result.afterPut} />
            </div>
            <p className={styles.missCheck}><code>get({learnMissKey})</code> on the starting cache<br />
              <strong>{result.miss}</strong><span> · order unchanged</span>
            </p>
          </>}
        </section>
      </div>
    </section>
  )
}
