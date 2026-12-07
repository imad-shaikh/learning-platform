'use client'

import Link from 'next/link'
import { useState } from 'react'
import { cachingModule } from '@/lib/modules'
import { createCache, requestCache, resetCache, type CacheState } from '@/lib/caching/cache'

const items = ['user:42', 'product:7', 'feed:home', 'settings']
const initialConfig = { capacity: 3, cacheLatencyMs: 5, databaseLatencyMs: 80, items }

export function CachingHeroDemo() {
  const [cache, setCache] = useState<CacheState>(() => createCache(initialConfig))

  const requestItem = (key: string) => setCache((current) => requestCache(current, key))
  const reset = () => setCache((current) => resetCache(current))

  return (
    <section className="cache-hero-demo" aria-labelledby="cache-hero-title">
      <div className="cache-hero-heading">
        <div><span className="hero-demo-title" id="cache-hero-title">Try a cache request</span><span className="hero-demo-subtitle">The fast path starts with a lookup</span></div>
        <span className="hero-demo-time">Capacity {cache.config.capacity}</span>
      </div>

      <div className="cache-hero-flow" aria-label="Client requests pass through a cache before reaching a database">
        <div className="cache-hero-node"><strong>Client</strong><small>request an item</small></div>
        <span className="cache-hero-arrow" aria-hidden="true">→</span>
        <div className="cache-hero-node cache-hero-cache"><strong>Cache</strong><small>{cache.entries.length} stored</small></div>
        <span className="cache-hero-arrow" aria-hidden="true">→</span>
        <div className="cache-hero-node"><strong>Database</strong><small>source of truth</small></div>
      </div>

      <div className="cache-hero-items" role="group" aria-label="Request an item">
        {items.map((item) => <button key={item} type="button" className="cache-item-button" onClick={() => requestItem(item)}>{item}</button>)}
      </div>

      <div className="cache-hero-state" aria-live="polite">
        <span className={`cache-outcome cache-outcome-${cache.lastAccess?.outcome ?? 'idle'}`}>{cache.lastAccess ? `Cache ${cache.lastAccess.outcome}` : 'Ready for a request'}</span>
        <span>{cache.lastAccess ? `${cache.lastAccess.key} · ${cache.lastAccess.latencyMs} ms from ${cache.lastAccess.source}` : 'Choose an item to populate the cache.'}</span>
      </div>

      <div className="cache-hero-entries" aria-label="Most recently used cache entries">
        {cache.entries.map((entry) => <span key={entry.key} className="cache-entry-pill">{entry.key}</span>)}
        {Array.from({ length: Math.max(0, cache.config.capacity - cache.entries.length) }, (_, index) => <span key={`empty-${index}`} className="cache-entry-pill cache-entry-empty">empty</span>)}
      </div>

      <div className="cache-hero-actions"><button type="button" className="button button-secondary" onClick={reset}>Reset</button><Link href={cachingModule.simulationHref} className="text-link">Full cache simulation <span aria-hidden="true">↗</span></Link></div>
      <p className="hero-demo-status">{cache.metrics.hits} hits · {cache.metrics.misses} misses · {cache.metrics.evictions} evictions</p>
    </section>
  )
}
