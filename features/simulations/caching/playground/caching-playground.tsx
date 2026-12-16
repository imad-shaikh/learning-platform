'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { VisualizerWorkspace } from '@/features/playground/visualizer-workspace'
import type { VisualizerData } from '@/content/modules'
import { cachePolicies, MAX_CACHE_CAPACITY, type CachePolicy } from '../engine/cache'
import {
  cacheKeys, compareCachePolicies, createExperiment, isWriteStrategy,
  maxCacheOperations, planCacheOperation, strategies, workloads,
  type CacheKey, type ExperimentConfig, type ExperimentFrame, type Strategy,
} from '../engine/experiment'
import { CachingExperimentDiagram } from './caching-experiment-diagram'
import { ExperimentInfo } from './experiment-info'
import styles from './caching-playground.module.css'

const speeds = { Slow: 2500, Normal: 1450, Fast: 600 }
type Workload = keyof typeof workloads
type Plan = NonNullable<ReturnType<typeof planCacheOperation>>
type Playback = { experiment: ReturnType<typeof createExperiment>; plan?: Plan; index: number; frame?: ExperimentFrame; playing: boolean; paused?: boolean; serial: number }

function initial(config: ExperimentConfig): Playback {
  return { experiment: createExperiment(config), index: 0, playing: false, serial: 0 }
}

function advance(current: Playback, sequence: readonly CacheKey[]) {
  const key = sequence[current.experiment.history.length]
  const plan = current.plan ?? (key && planCacheOperation(current.experiment, key))
  if (!plan) return { ...current, playing: false }
  const frame = plan.frames[current.index]
  const done = current.index + 1 === plan.frames.length
  return {
    experiment: done ? plan.after : current.experiment,
    plan: done ? undefined : plan,
    index: done ? 0 : current.index + 1,
    playing: current.playing && (!done || plan.after.history.length < sequence.length),
    frame,
    serial: current.serial + 1,
  }
}

export function CachingPlayground(data: VisualizerData) {
  const [workload, setWorkload] = useState<Workload>('repeated')
  const [speed, setSpeed] = useState<keyof typeof speeds>('Normal')
  const [run, setRun] = useState(() => initial({ capacity: 3, policy: 'LRU', strategy: 'aside' }))
  const [compare, setCompare] = useState(false)
  const { experiment, plan, index, frame, playing, serial } = run
  const { capacity, policy, strategy } = experiment.config
  const { history } = experiment
  const { metrics } = experiment.cache
  const entries = frame?.entries ?? experiment.cache.entries
  const db = frame?.database ?? experiment.database
  const sequence = workloads[workload].keys
  const manual = workload === 'manual'
  const writing = isWriteStrategy(strategy)
  const hasNext = Boolean(plan) || history.length < sequence.length
  const duration = speeds[speed]

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setRun((current) => current === run ? advance(current, sequence) : current)
    }, duration)
    return () => window.clearTimeout(timer)
  }, [run, playing, duration, sequence])

  function reset(change: Partial<ExperimentConfig> = {}) {
    setCompare(false)
    setRun(initial({ ...experiment.config, ...change }))
  }

  function start() {
    setCompare(false)
    setRun((current) => current.playing ? { ...current, playing: false, paused: true } : advance({ ...current, playing: true }, sequence))
  }

  function request(key: CacheKey) {
    setCompare(false)
    setRun((current) => {
      if (current.plan || current.playing) return current
      const plan = planCacheOperation(current.experiment, key)
      return plan ? advance({ ...current, plan, playing: true }, sequence) : current
    })
  }

  return <VisualizerWorkspace title="Caching Simulator" {...data}>
    <p className={styles.subtitle}>Explore how data moves through a cache, how eviction changes its contents, and how workloads affect performance.</p>
    <div className={styles.speed}><label>Speed <select value={speed} onChange={(e) => setSpeed(e.target.value as keyof typeof speeds)}>
      {Object.keys(speeds).map((value) => <option key={value}>{value}</option>)}
    </select></label></div>
    <section aria-label="Simulation workspace" className={styles.experiment}>
      <div className={styles.scenario}>
        <label>Strategy<select value={strategy} onChange={(e) => reset({ strategy: e.target.value as Strategy })}>
          {Object.entries(strategies).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <label>Workload<select value={workload} onChange={(e) => { setWorkload(e.target.value as Workload); reset() }}>
          {Object.entries(workloads).map(([key, {label}]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Policy<select aria-label="Eviction policy" value={policy} onChange={(e) => reset({ policy: e.target.value as CachePolicy })}>
          {['LRU', ...cachePolicies.filter((name) => name !== 'LRU')].map((name) => <option key={name}>{name}</option>)}
        </select></label>
        <label><span className={styles.sectionline}>Capacity <output>{capacity} items</output></span>
          <input aria-label="Cache capacity" type="range" min="1" max={MAX_CACHE_CAPACITY} value={capacity}
            onChange={(e) => reset({ capacity: Number(e.target.value) })} /></label>
      </div>
      <div className={styles.traceArea}>
        <div className={styles.sectionline}><h2>{manual ? 'Choose an item' : writing ? 'Write sequence' : 'Read sequence'}</h2>
          <span>{history.length} {manual ? `/ ${maxCacheOperations}` : `of ${sequence.length}`} operations</span></div>
        {manual ? <div className={styles.trace} role="group" aria-label="Request an item">
          {cacheKeys.map((key) => <button type="button" key={key} disabled={Boolean(plan) || playing || history.length >= maxCacheOperations} onClick={() => request(key)}>{key}</button>)}
        </div> : <div className={styles.trace} aria-label="Request sequence">
          {sequence.map((key, i) => <span key={i} className={styles.chip} data-result={history[i]?.outcome}
            data-next={i === history.length}>{key}<small>{history[i] ? outcomeLabel(history[i].outcome, writing) : i+1}</small></span>)}
        </div>}
        <div className={styles.actions}>
          {(!manual || plan) && <><button className={styles.primary} type="button" disabled={!playing && !hasNext} onClick={start}>{playing ? <><ControlIcon path="M6 4v8m4-8v8" /> Pause</> : <><ControlIcon path="m5 3 8 5-8 5z" /> Run</>}</button>
            <button type="button" disabled={playing || !hasNext} onClick={() => { setCompare(false); setRun((current) => advance(current, sequence)) }}>Step <ControlIcon path="M3 8h10m-4-4 4 4-4 4" /></button></>}
          <button className={styles.reset} type="button" onClick={() => reset()}><ControlIcon path="M3 7a5 5 0 1 1 .6 4M3 3v4h4" /> Reset</button>
          {plan && <span>Stage {index} of {plan.frames.length}</span>}
        </div>
      </div>
      <div className={styles.stage}>
        <div className={styles.canvas}>
          <div className={styles.sectionline}><h2>Request path</h2><span>{strategies[strategy]}</span></div>
          <CachingExperimentDiagram strategy={strategy} frame={frame} active={Boolean(plan)} paused={Boolean(run.paused)}
            slots={`${entries.length}/${capacity} items`} duration={duration} stepKey={String(serial)} />
          <div className={styles.outcome} role="status" aria-label="Operation outcome" data-result={frame?.result}><strong>{frame?.title ?? 'Ready'}</strong><span>{frame?.detail}</span></div>
          <div className={styles.sectionline}><h2>Cache contents</h2><span>{entries.length} / {capacity} occupied</span></div>
          <div className={styles.slots} style={{ '--capacity': capacity } as CSSProperties}>
            {Array.from({ length: capacity }, (_, i) => {
              const entry = entries[i]
              return <div key={i} className={styles.slot} data-empty={!entry} data-active={Boolean(entry && entry.key === (plan?.key ?? history.at(-1)?.key))}>
                <strong>{entry?.key ?? '–'}</strong>{writing && entry && <span>${entry.value}</span>}
                <small>{entry ? policy === 'FIFO' ? `Inserted #${entry.insertedAt+1}` : `${entry.accesses} accesses` : 'Empty'}</small></div>
            })}
          </div>
          <div className={styles.recency}><span>Most recently used</span><span>Least recently used</span></div>
          {writing && <section className={styles.writeState}>
            <div className={styles.sectionline}><h2>Backing store</h2><span>{frame?.pending ? '1 pending write' : 'No pending writes'}</span></div>
            <div className={styles.db}>{cacheKeys.map((key) => <span key={key} data-pending={Boolean(frame?.pending && plan?.key === key)}><strong>{key}</strong>${db[key]}</span>)}</div>
            <p>{frame?.acknowledged ? 'Client acknowledged' : 'Client not yet acknowledged'}</p>
          </section>}
        </div>
        <section className={styles.metrics} aria-label="Simulation metrics">
          <div className={styles.sectionline}><h2>Performance</h2><ExperimentInfo label="About performance metrics">{writing
            ? 'Writes allocate missing entries. Write-behind flushes before the next operation. Failures and write latency are outside the model.'
            : 'Hits take 5 ms. Misses take 80 ms total.'} Metrics count finished operations. Random uses seed 1.</ExperimentInfo></div>
          <div className={styles.metric}><span>{writing ? 'Already cached' : 'Hit rate'}</span>
            <strong>{metrics.requests ? percent(metrics.hitRate) : '—'}</strong>
            <div className={styles.meter} aria-hidden="true"><div style={{width: percent(metrics.hitRate)}} /></div>
            <span>{metrics.hits} {writing ? 'cached' : 'hits'} / {metrics.requests} operations</span></div>
          <Metric label={writing ? 'Completed writes' : 'Mean latency'} value={writing ? metrics.requests : metrics.requests ? latency(metrics.averageLatencyMs) : '—'} />
          <div className={styles.metricRow}><Metric label={writing ? 'Allocations' : 'Misses'} value={metrics.misses} /><Metric label="Evictions" value={metrics.evictions} /></div>
        </section>
      </div>
      <details className={styles.history}><summary>Request history <span>({history.length})</span></summary>
        <table><thead><tr>{['#','Item','Outcome','Evicted','Latency'].map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{history.length ? history.map((item,i) => <tr key={i}><td>{i+1}</td><td>{item.key}</td><td>{outcomeLabel(item.outcome, writing)}</td><td>{item.evictedKey ?? '—'}</td><td>{writing ? '—' : `${item.latencyMs} ms`}</td></tr>)
            : <tr><td colSpan={5}>No operations yet.</td></tr>}</tbody></table>
      </details>
    </section>
    <section className={styles.comparison} aria-label="Compare eviction policies">
      <div className={styles.compareActions}><button type="button" disabled={!history.length || Boolean(plan) || playing}
        aria-expanded={compare} aria-controls="cache-policy-results" onClick={() => setCompare(!compare)}>See how other eviction policies compare</button>
        <ExperimentInfo label="About policy comparison">Replays your {history.length} completed operations from an empty cache with {capacity} slots. Only the eviction policy changes. Random uses seed 1.</ExperimentInfo></div>
      <div id="cache-policy-results" hidden={!compare}>{compare && <table><caption>Completed workload · {strategies[strategy]} · {capacity} slots</caption>
        <thead><tr>{['Policy', writing ? 'Cached' : 'Hits', writing ? 'Cached rate' : 'Hit rate','Evictions',writing ? 'Writes' : 'Mean latency'].map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{compareCachePolicies(experiment).map((row) => <tr key={row.policy} data-selected={row.policy === policy}>
          <th scope="row">{row.policy}</th><td>{row.hits}</td><td>{percent(row.hitRate)}</td><td>{row.evictions}</td><td>{writing ? row.requests : latency(row.averageLatencyMs)}</td></tr>)}</tbody></table>}</div>
    </section>
  </VisualizerWorkspace>
}

function outcomeLabel(outcome: 'hit' | 'miss', writing: boolean) {
  return writing ? outcome === 'hit' ? 'Update' : 'Allocate' : outcome === 'hit' ? 'Hit' : 'Miss'
}
const percent = (rate: number) => `${(rate * 100).toFixed(1)}%`
const latency = (ms: number) => `${ms.toFixed(1)} ms`
function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className={styles.metric}><span>{label}</span><strong>{value}</strong></div>
}

function ControlIcon({ path }: { path: string }) {
  return <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}
