'use client'

import { createElement, useId, useState } from 'react'
import { cachePolicies, createCache, requestCache, type CacheMetrics, type CachePolicy, type CacheState } from '@/lib/caching/cache'
import { InlineQuestion } from './inline-question'
import { CachingReadPath } from './caching-read-path'
import styles from './caching-lesson-example.module.css'

const hitMs = 5
const missMs = 80

function trace(items: string[], capacity: number, policy: CachePolicy = 'LRU') {
  let cache = createCache({ capacity, items, policy, cacheLatencyMs: hitMs, databaseLatencyMs: missMs })
  return items.map((key) => {
    cache = requestCache(cache, key)
    return cache
  })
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

const sequence = ['A', 'B', 'A', 'A', 'B', 'C']
const policyExamples = cachePolicies.map((policy) => ({
  policy, victim: trace(sequence, 2, policy).at(-1)!.lastAccess!.evictedKey,
}))
const policyDetails: Record<CachePolicy, { reason: string; rule: string }> = {
  FIFO: { reason: 'A was inserted before B, even though both keys were used again.', rule: 'victim = entry with earliest insertion' },
  LRU: { reason: 'A was accessed least recently. The last B refreshed B’s position.', rule: 'victim = entry with earliest last access' },
  LFU: { reason: 'B has two accesses and A has three. On a tie, remove the least recently used of the tied entries.', rule: 'victim = entry with smallest (access count, last access time)' },
  Random: { reason: 'Either entry is eligible. With seed 1, the first draw selects B from the most-recent-first list [B, A].',
    rule: 'entries = cache in most-recent-first order\ndraw = next random fraction below 1\nindex = round down (draw × entry count)\nvictim = entries[index]' },
}

function PolicyComparison() {
  const [policy, setPolicy] = useState<CachePolicy>('LRU')
  return (
    <div className={styles.policyComparison} data-testid="caching-policy-comparison">
      <label className={styles.policySelect}>Policy to inspect
        <select value={policy} onChange={(event) => setPolicy(event.target.value as CachePolicy)}>
          {cachePolicies.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {policyExamples.map(({ policy: name, victim }) => (
        <div key={name} hidden={name !== policy}>
          <p><strong>{name} evicts {victim}.</strong> {policyDetails[name].reason}</p>
          <details>
            <summary>{name} pseudocode</summary>
            <pre><code>{`if key is in cache:
  update access count and last access
  return cached value

value = read key from database
if cache is full:
${policyDetails[name].rule.split('\n').map((line) => '  ' + line).join('\n')}
  remove victim
insert key and value with access count 1
record insertion and last access
return value`}</code></pre>
          </details>
        </div>
      ))}
      <table className={styles.table}>
        <caption>Eviction on the final request for C</caption>
        <thead><tr><th scope="col">Policy</th><th scope="col">Evicted key</th></tr></thead>
        <tbody>{policyExamples.map(({ policy: name, victim }) => (
          <tr key={name}><th scope="row">{name}</th><td>{victim}{name === 'Random' && ' (seed 1)'}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function TraceCalculations({ metrics }: { metrics: CacheMetrics }) {
  const { hits, misses, requests, hitRate, averageLatencyMs } = metrics
  const number = (value: number) => createElement('mn', null, value)
  const operator = (value: string) => createElement('mo', null, value)
  return (
    <div className={styles.traceMath}>
      {createElement('math', { display: 'block', 'aria-label': `Hit rate is ${hitRate * 100} percent` },
        createElement('mi', null, 'r'), operator('='),
        createElement('mfrac', null, number(hits), number(requests)),
        operator('='), number(hitRate * 100), operator('%'))}
      {createElement('math', { display: 'block', 'aria-label': `Mean latency is ${averageLatencyMs} ms` },
        createElement('mi', null, 'L'), operator('='),
        createElement('mfrac', null, createElement('mrow', null,
          number(hits), operator('×'), number(hitMs), operator('+'), number(misses), operator('×'), number(missMs)),
        number(requests)), operator('='), number(averageLatencyMs), createElement('mtext', null, ' ms'))}
    </div>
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
          <InlineQuestion kind="Consider" prompt="Which key will C evict?" options={['A', 'B']} answer="B"
            explanation="The second read of A refreshed it. Request C to see the eviction."
            onAnswer={setPrediction} />
        </>
      )}
      {shown === 4 && <TraceCalculations metrics={metrics} />}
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
  const [prediction, setPrediction] = useState(false)
  return (
    <div data-testid="caching-capacity-comparison">
      <InlineQuestion kind="Consider" prompt="For A, B, A, C, B at capacity 3, will the final B hit or miss?"
        options={['Hit', 'Miss']} answer="Hit"
        explanation="At capacity 3, C fits without evicting B. At capacity 2, C evicts B, so the final B misses."
        onAnswer={() => setPrediction(true)} />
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
  return <div data-testid="caching-freshness">
    <InlineQuestion kind="Consider" prompt="What price does the shopper see on a cache hit?" options={['$20', '$25']} answer="$20"
      explanation="The app serves the cached $20 copy without reading the database." />
  </div>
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
    <div className={styles.exerciseControls} data-testid="caching-independent-task">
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
        <p>Final order [{order(independentEnd)}]. The fourth request is the only hit. Z evicts X, and the final X evicts Z.
          That’s {independentEnd.metrics.evictions} evictions.</p>
        <TraceCalculations metrics={independentEnd.metrics} />
      </details>
    </div>
  )
}

export function CachingLessonExample({ example = 'read-path' }: {
  example?: 'strategy-check' | 'read-path' | 'policies' | 'lru' | 'capacity' | 'freshness' | 'independent'
}) {
  switch (example) {
    case 'strategy-check': return <InlineQuestion kind="Consider"
      prompt="Which strategy lets the application avoid handling a database read on a cache miss?"
      options={['Cache-aside', 'Read-through']} answer="Read-through"
      explanation="The read-through cache layer calls its database loader. In cache-aside, the app handles the miss." />
    case 'read-path': return <CachingReadPath />
    case 'policies': return <PolicyComparison />
    case 'lru': return <WorkedTrace />
    case 'capacity': return <CapacityComparison />
    case 'freshness': return <Freshness />
    case 'independent': return <IndependentTask />
  }
}
