'use client'

import { useRef, useState } from 'react'
import {
  checkLearn, learnCapacity, learnHitKey, learnInitial, learnInsertKey, learnInsertValue, learnMissKey, learnSlots,
} from './learn-fixture'
import styles from './preview.module.css'

const blankLines = learnSlots.map(() => null)

function CacheOrder({ entries }: { entries: typeof learnInitial }) {
  return (
    <ol className={styles.cacheOrder} aria-label="Cache entries, least to most recent">
      {entries.map(({ key, value }) => <li key={key}><strong>{key}</strong><span>{value}</span></li>)}
    </ol>
  )
}

export function LruGetLearn() {
  const [lines, setLines] = useState<(string | null)[]>(blankLines)
  const [active, setActive] = useState(0)
  const [result, setResult] = useState<ReturnType<typeof checkLearn>>(null)
  const slotButtons = useRef<(HTMLButtonElement | null)[]>([])

  function setLine(index: number, choice: string | null) {
    setLines((current) => current.map((line, slot) => slot === index ? choice : line))
    setResult(null)
  }

  const checked = result !== null
  const correct = checked && result.feedback.length === 0
  const bank = learnSlots[active]

  return (
    <div className={styles.learnGrid}>
      <div className={styles.construction}>
        <h2 id="learn-heading">Complete <code>get(key)</code></h2>
        <p>Choose a blank, then select a line. MRU means most recently used.</p>
        <div className={styles.codeEditor} role="group" aria-label="Pseudocode for get(key)">
          <div className={styles.staticLine}><span aria-hidden="true">1</span><code>get(key):</code></div>
          <div className={styles.staticLine}><span aria-hidden="true">2</span><code className={styles.indent}>if key is absent:</code></div>
          {learnSlots.map(({ label, choices }, index) => {
            const choice = choices.find(({ id }) => id === lines[index])
            return (
              <div className={styles.editorLine} key={label}>
                <span aria-hidden="true">{index + 3}</span>
                <div className={index === 0 ? styles.branchIndent : styles.indent}>
                  <button type="button" className={styles.slot} aria-pressed={active === index} data-empty={!choice}
                    aria-label={choice ? `${label}: ${choice.code}` : `${label}: empty`}
                    ref={(button) => { slotButtons.current[index] = button }}
                    onClick={() => setActive(index)}>
                    <code>{choice?.code ?? 'Choose a line'}</code>
                  </button>
                  {choice && <button type="button" className={styles.remove} aria-label={`Remove ${label.toLowerCase()}`}
                    onClick={() => {
                      setLine(index, null)
                      setActive(index)
                      slotButtons.current[index]?.focus()
                    }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>}
                </div>
              </div>
            )
          })}
        </div>
        <fieldset className={styles.bank}>
          <legend>{bank.label} options</legend>
          <div>
            {bank.choices.map(({ id, code }) =>
              <button key={id} type="button" className="button button-secondary" aria-pressed={lines[active] === id}
                onClick={() => setLine(active, id)}><code>{code}</code></button>)}
          </div>
        </fieldset>
        <div className={styles.actions}>
          <button type="button" className="button button-primary" disabled={lines.includes(null)}
            onClick={() => setResult(checkLearn(lines))}>Run trace</button>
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

      <section className={styles.trace} aria-labelledby="trace-heading">
        <h3 id="trace-heading">Cache trace</h3>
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
  )
}
