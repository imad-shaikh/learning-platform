'use client'

import { useId, useState } from 'react'
import { createCache, requestCache, type CacheState } from '@/lib/caching/cache'
import { LessonAnimation } from './lesson-animation'
import styles from './caching-lesson-example.module.css'

const hitMs = 5
const missMs = 80

function trace(items: string[], capacity: number) {
  let cache = createCache({ capacity, items, cacheLatencyMs: hitMs, databaseLatencyMs: missMs })
  return items.map((key) => {
    cache = requestCache(cache, key)
    return cache
  })
}

// The bypass is a separate direct read and leaves the initial cache empty.
const [firstRead, repeatRead] = trace(['Product', 'Product'], 2)
const readFrames = [
  { id: 'bypass', label: 'Bypass the cache', caption: 'The app reads the database and returns the product. The cache stays empty.',
    path: 'App → Database → App → Shopper', latency: missMs, databaseReads: 1 },
  { id: 'miss', label: 'First cached lookup', caption: 'The cache is empty. The app reads the database, stores the product in the cache, then returns it.',
    path: 'App → Cache (miss), then App → Database → App, then store in Cache and return to Shopper',
    latency: firstRead.lastAccess!.latencyMs, databaseReads: firstRead.metrics.misses },
  { id: 'hit', label: 'Repeat lookup', caption: 'The app returns the cached product. This request adds no database reads.',
    path: 'App → Cache (hit) → App → Shopper', latency: repeatRead.lastAccess!.latencyMs, databaseReads: repeatRead.metrics.misses },
] as const

function ReadPath() {
  return (
    <LessonAnimation<(typeof readFrames)[number]> title="Read one product" frames={readFrames} testId="caching-read-path" draw={(frame) => (
      <div className={styles.readScene}>
        <p><strong>Read path</strong> {frame.path}</p>
        <p><strong>{frame.latency} ms</strong> · {frame.id === 'hit' ? '0 database reads this request' : '1 database read this request'}
          {frame.id !== 'bypass' && ` · ${frame.databaseReads} total with caching`}</p>
      </div>
    )} />
  )
}

const worked = trace(['A', 'B', 'A', 'C'], 2)
const comparison = [2, 3].map((capacity) => trace(['A', 'B', 'A', 'C', 'B'], capacity)[4])
const independent = trace(['X', 'Y', 'Z', 'Y', 'X'], 2)
const independentEnd = independent[4]

function order(cache: CacheState) {
  return cache.entries.map(({ key }) => key).join(', ')
}

function TraceRow({ cache }: { cache: CacheState }) {
  const access = cache.lastAccess!
  return <tr>
    <td>{access.key}</td><td>{access.outcome}</td><td>{order(cache)}</td>
    <td>{access.evictedKey ?? '—'}</td><td>{access.latencyMs} ms</td>
  </tr>
}

function TraceTable({ frames }: { frames: CacheState[] }) {
  return (
    <table className={styles.table}>
      <thead><tr>
        <th scope="col">Read</th><th scope="col">Result</th><th scope="col">MRU first</th>
        <th scope="col">Evicted</th><th scope="col">Latency</th>
      </tr></thead>
      <tbody>{frames.map((cache) => <TraceRow key={cache.metrics.requests} cache={cache} />)}</tbody>
    </table>
  )
}

function WorkedTrace() {
  const [shown, setShown] = useState(0)
  const [prediction, setPrediction] = useState('')
  const nextKey = worked[shown]?.lastAccess?.key
  const metrics = worked[3].metrics

  return (
    <div className={styles.exercise} data-testid="caching-lru-trace">
      <p><strong>Requests</strong> A, B, A, C</p>
      {shown > 0 ? <TraceTable frames={worked.slice(0, shown)} /> : <p>The cache is empty.</p>}
      <p role="status">
        {shown > 0 && <>After read {shown}, the cache is [{order(worked[shown - 1])}], most recently used first.</>}
        {shown === 4 && (
          <> C misses and evicts B. {prediction === 'B' ? 'Your prediction was correct.' : 'The hit on A made B the least recently used.'}</>
        )}
      </p>
      {shown === 3 && (
        <>
          <details><summary>Hint</summary><p>Look at the most recent access to each key, including the hit on A.</p></details>
          <fieldset>
            <legend>C is next. Which key will be evicted?</legend>
            <div className={styles.actions}>
              {['A', 'B'].map((key) => (
                <button type="button" key={key} aria-pressed={prediction === key} onClick={() => setPrediction(key)}>{key}</button>
              ))}
            </div>
          </fieldset>
        </>
      )}
      {shown === 4 && (
        <p><strong>Hit rate</strong> 1 / 4 = {metrics.hitRate * 100}%.{' '}
          <strong>Mean latency</strong> (5 + 3 × 80) / 4 = {metrics.averageLatencyMs} ms.</p>
      )}
      <div className={styles.actions}>
        {nextKey && <button type="button" aria-disabled={shown === 3 && !prediction} onClick={() => {
          if (shown !== 3 || prediction) setShown(shown + 1)
        }}>Request {nextKey}</button>}
        <button type="button" onClick={() => { setShown(0); setPrediction('') }}>Reset trace</button>
      </div>
    </div>
  )
}

function CapacityComparison() {
  const [prediction, setPrediction] = useState<'hit' | 'miss'>()
  return (
    <div className={styles.exercise} data-testid="caching-capacity-comparison">
      <fieldset>
        <legend>For A, B, A, C, B at capacity 3, will the final B hit or miss?</legend>
        <div className={styles.actions}>
          <button type="button" aria-pressed={prediction === 'hit'} onClick={() => setPrediction('hit')}>Hit</button>
          <button type="button" aria-pressed={prediction === 'miss'} onClick={() => setPrediction('miss')}>Miss</button>
        </div>
      </fieldset>
      <p role="status">{prediction && (
        <>{prediction === 'hit' ? 'Correct.' : 'The final B is a hit.'} At capacity 3, C fits without evicting B.
          At capacity 2, C evicts B, and the final B misses and evicts A.</>
      )}</p>
      {prediction && (
        <table className={styles.table}>
          <thead><tr>
            <th scope="col">Capacity</th><th scope="col">Hits</th><th scope="col">Evictions</th><th scope="col">Mean latency</th>
          </tr></thead>
          <tbody>{comparison.map(({ config, metrics }) => (
            <tr key={config.capacity}>
              <th scope="row">{config.capacity}</th><td>{metrics.hits} of 5</td>
              <td>{metrics.evictions}</td><td>{metrics.averageLatencyMs} ms</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </div>
  )
}

function Freshness() {
  const [choice, setChoice] = useState<number>()
  return (
    <div className={styles.exercise} data-testid="caching-freshness">
      <fieldset>
        <legend>What price does the shopper see on a cache hit?</legend>
        <div className={styles.actions}>
          {[20, 25].map((price) => <button type="button" key={price} aria-pressed={choice === price} onClick={() => setChoice(price)}>${price}</button>)}
        </div>
      </fieldset>
      <p role="status">{choice !== undefined && (
        <>{choice === 20 ? 'Correct.' : 'The shopper sees $20.'} The hit serves the cached $20 copy without reading the database.</>
      )}</p>
    </div>
  )
}

const fields = [
  { id: 'order', label: 'Final order (MRU first)', hint: 'Enter two keys separated by a comma or a space.',
    check: (value: string) => value.toUpperCase().replace(/^\[\s*(.*?)\s*\]$/, '$1').split(/\s*,\s*|\s+/).join(', ') === order(independentEnd),
    retry: 'Put the last requested key first, then follow the order after the previous read.' },
  { id: 'rate', label: 'Hit rate (%)', hint: 'Enter a percentage from 0 to 100.',
    check: (value: string) => numericAnswer(value, /\s*%$/) === independentEnd.metrics.hitRate * 100,
    retry: 'Divide hits by all five requests, then multiply by 100.' },
  { id: 'evictions', label: 'Evictions', hint: 'Count removed keys.',
    check: (value: string) => numericAnswer(value) === independentEnd.metrics.evictions,
    retry: 'Count a removal only when a miss inserts into a full cache.' },
  { id: 'latency', label: 'Mean latency (ms)', hint: 'Enter the mean in milliseconds.',
    check: (value: string) => numericAnswer(value, /\s*ms$/i) === independentEnd.metrics.averageLatencyMs,
    retry: 'Add 5 ms for each hit and 80 ms for each miss, then divide by five.' },
] as const

function numericAnswer(value: string, unit?: RegExp) {
  const number = unit ? value.replace(unit, '') : value
  return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(number) ? Number(number) : NaN
}

type FieldId = (typeof fields)[number]['id']
type FieldValues = Partial<Record<FieldId, string>>

function IndependentTask() {
  const id = useId()
  const [answers, setAnswers] = useState<FieldValues>({})
  const [feedback, setFeedback] = useState<FieldValues>({})

  return (
    <div className={styles.exercise} data-testid="caching-independent-task">
      <form onSubmit={(event) => {
        event.preventDefault()
        const result: FieldValues = {}
        for (const field of fields) {
          const answer = answers[field.id]?.trim()
          result[field.id] = !answer ? 'Enter an answer.' : field.check(answer) ? 'Correct.' : field.retry
        }
        setFeedback(result)
      }}>
        <div className={styles.fields}>
          {fields.map(({ id: field, label, hint }) => (
            <div key={field} className={styles.field}>
              <label htmlFor={`${id}-${field}`}>{label}</label>
              <input
                id={`${id}-${field}`}
                type="text"
                inputMode={field === 'order' ? 'text' : field === 'evictions' ? 'numeric' : 'decimal'}
                autoComplete="off"
                aria-describedby={`${id}-${field}-hint ${id}-${field}-feedback`}
                aria-invalid={feedback[field] ? feedback[field] !== 'Correct.' : undefined}
                value={answers[field] ?? ''}
                onChange={(event) => {
                  setAnswers({ ...answers, [field]: event.target.value })
                  setFeedback({ ...feedback, [field]: undefined })
                }}
              />
              <small id={`${id}-${field}-hint`}>{hint}</small>
              <p id={`${id}-${field}-feedback`} role="status">{feedback[field]}</p>
            </div>
          ))}
        </div>
        <button type="submit">Check answers</button>
      </form>
      <details>
        <summary>Show worked solution</summary>
        <TraceTable frames={independent} />
        <p>Final order [{order(independentEnd)}]. The fourth request is the only hit, so the hit rate is
          1 / 5 = {independentEnd.metrics.hitRate * 100}%. Z evicts X, and the final X evicts Z.
          That’s {independentEnd.metrics.evictions} evictions. Mean latency is (5 + 4 × 80) / 5 = {independentEnd.metrics.averageLatencyMs} ms.</p>
      </details>
    </div>
  )
}

export function CachingLessonExample({ example = 'read-path' }: {
  example?: 'read-path' | 'lru' | 'capacity' | 'freshness' | 'independent'
}) {
  switch (example) {
    case 'read-path': return <ReadPath />
    case 'lru': return <WorkedTrace />
    case 'capacity': return <CapacityComparison />
    case 'freshness': return <Freshness />
    case 'independent': return <IndependentTask />
  }
}
