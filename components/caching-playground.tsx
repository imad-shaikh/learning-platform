'use client'

import { ArrowUpRight } from '@/components/control-icons'
import { useEffect, useMemo, useState } from 'react'
import { SimulationFlow, SimulationMetrics, SimulationStage } from '@/components/simulation-stage'
import stageStyles from './simulation-stage.module.css'
import styles from './caching-playground.module.css'
import { VisualizerWorkspace } from '@/components/visualizer-workspace'
import type { VisualizerData } from '@/lib/modules'
import { createCache, requestCache, resetCache, type CacheState } from '@/lib/caching/cache'

const items = ['user:42', 'product:7', 'feed:home', 'settings', 'course:020']
const initialCapacity = 3

export function CachingPlayground(data: VisualizerData) {
  const [capacity, setCapacity] = useState(initialCapacity)
  const config = useMemo(() => ({ capacity, cacheLatencyMs: 5, databaseLatencyMs: 80, items }), [capacity])
  const [cache, setCache] = useState<CacheState>(() => createCache(config))

  useEffect(() => setCache(createCache(config)), [config])

  const requestItem = (key: string) => setCache((current) => requestCache(current, key))
  const reset = () => setCache((current) => resetCache(current))
  const outcome = cache.lastAccess

  return (
    <VisualizerWorkspace title="Caching Simulator" {...data}>
      <SimulationStage
        toolbar={<>
          <div className={stageStyles.actions}>
            <label className={`${stageStyles.field} ${styles.capacity}`}>
              <span>Cache capacity <output>{capacity} items</output></span>
              <input type="range" aria-label="Cache capacity" aria-valuetext={`${capacity} items`} min="1" max="5" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} />
            </label>
            <button type="button" className="button button-secondary" onClick={reset}>Reset simulation</button>
          </div>
          <div className={`cache-request-list ${styles.requests}`} role="group" aria-label="Request an item">
            {items.map((item) => <button key={item} type="button" className={`button button-secondary ${styles.request}`} onClick={() => requestItem(item)}>{item}<ArrowUpRight /></button>)}
          </div>
        </>}
        inspector={<>
          <div aria-live="polite">
            <h3>{outcome ? `${outcome.key} was a cache ${outcome.outcome}` : 'Choose an item to begin.'}</h3>
            <p>{outcome ? `${outcome.latencyMs} ms from the ${outcome.source}${outcome.evictedKey ? ` · evicted ${outcome.evictedKey}` : ''}.` : 'A miss reads the database and stores the item. A hit reads the cached copy.'}</p>
          </div>
          <SimulationMetrics label="Cache metrics" values={[
            ['Requests', cache.metrics.requests],
            ['Hit rate', `${Math.round(cache.metrics.hitRate * 100)}%`],
            ['Evictions', cache.metrics.evictions],
            ['Average latency', `${cache.metrics.averageLatencyMs.toFixed(0)} ms`],
          ]} />
          <section aria-labelledby="cache-entries-title">
            <h3 id="cache-entries-title">Cache contents</h3>
            {cache.entries.length ? (
              <>
                <p>Most recently used first</p>
                <ol className={styles.entries}>
                  {cache.entries.map((entry) => <li key={entry.key}><strong>{entry.key}</strong><span>{entry.value}</span></li>)}
                </ol>
              </>
            ) : <p>No items cached yet.</p>}
          </section>
        </>}
      >
        <SimulationFlow label="Client cache database topology" nodes={[
          { title: 'Client', detail: 'request' },
          { title: 'Cache', detail: `${cache.entries.length} / ${capacity} stored`, active: outcome?.source !== 'database' },
          { title: 'Database', detail: 'source of truth', active: outcome?.source === 'database' },
        ]} />
      </SimulationStage>
    </VisualizerWorkspace>
  )
}
