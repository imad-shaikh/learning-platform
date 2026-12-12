'use client'

import { ArrowUpRight } from '@/components/control-icons'
import { useEffect, useMemo, useState } from 'react'
import { VisualizerWorkspace } from '@/components/visualizer-workspace'
import { cachingModule } from '@/lib/modules'
import { createCache, requestCache, resetCache, type CacheState } from '@/lib/caching/cache'

const items = ['user:42', 'product:7', 'feed:home', 'settings', 'course:020']
const initialCapacity = 3

export function CachingPlayground() {
  const [capacity, setCapacity] = useState(initialCapacity)
  const config = useMemo(() => ({ capacity, cacheLatencyMs: 5, databaseLatencyMs: 80, items }), [capacity])
  const [cache, setCache] = useState<CacheState>(() => createCache(config))

  useEffect(() => setCache(createCache(config)), [config])

  const requestItem = (key: string) => setCache((current) => requestCache(current, key))
  const reset = () => setCache((current) => resetCache(current))
  const outcome = cache.lastAccess

  return (
    <VisualizerWorkspace title="Caching Simulator" module={cachingModule}>
      <div className="simulation-controls cache-config" role="group" aria-label="Cache configuration">
        <label>Cache capacity <output>{capacity} items</output><input type="range" min="1" max="5" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} /></label>
      </div>

      <div className="cache-topology" aria-label="Client cache database topology">
        <div className="cache-topology-flow"><div className="cache-topology-node"><strong>Client</strong><small>request</small></div><span aria-hidden="true">→</span><div className="cache-topology-node cache-topology-cache"><strong>Cache</strong><small>{cache.entries.length} / {capacity} stored</small></div><span aria-hidden="true">→</span><div className="cache-topology-node"><strong>Database</strong><small>source of truth</small></div></div>
        <div className="cache-request-list" role="group" aria-label="Request an item">
          {items.map((item) => <button key={item} type="button" className="cache-request-button" onClick={() => requestItem(item)}>{item}<ArrowUpRight /></button>)}
        </div>
        <p className="visualizer-canvas-note">Check the cache first. Misses read the database and populate the cache.</p>
      </div>

      <div className="metric-grid" aria-label="Cache metrics">
        <div><span>Hit rate</span><strong>{Math.round(cache.metrics.hitRate * 100)}%</strong></div>
        <div><span>Requests</span><strong>{cache.metrics.requests}</strong></div>
        <div><span>Evictions</span><strong>{cache.metrics.evictions}</strong></div>
        <div><span>Average latency</span><strong>{cache.metrics.averageLatencyMs.toFixed(0)} ms</strong></div>
      </div>

      <div className="cache-result" aria-live="polite">
        <div><h3>{outcome ? `${outcome.key} was a cache ${outcome.outcome}` : 'Choose an item to begin.'}</h3><p>{outcome ? `${outcome.latencyMs} ms from the ${outcome.source}${outcome.evictedKey ? ` · evicted ${outcome.evictedKey}` : ''}.` : 'The first request for an item will travel to the database.'}</p></div>
        <button type="button" className="button button-secondary" onClick={reset}>Reset simulation</button>
      </div>

      <section className="cache-entries-panel" aria-labelledby="cache-entries-title"><div className="section-heading-row"><h3 id="cache-entries-title">Cache contents</h3><span className="muted-label">Front = most recent</span></div><div className="cache-entry-list">{cache.entries.length > 0 ? cache.entries.map((entry) => <div key={entry.key} className="cache-entry-row"><strong>{entry.key}</strong><span>{entry.value}</span></div>) : <p className="muted-note">No items cached yet.</p>}</div></section>
    </VisualizerWorkspace>
  )
}
