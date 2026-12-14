'use client'

import { useId, type CSSProperties } from 'react'
import { createCache, requestCache } from '@/lib/caching/cache'
import { LessonAnimation } from './lesson-animation'
import styles from './caching-lesson-example.module.css'

const nodes = [
  { label: 'Shopper', x: 8, y: 58, width: 76 },
  { label: 'App', x: 134, y: 58, width: 68 },
  { label: 'Cache', x: 262, y: 22, width: 90 },
  { label: 'Database', x: 262, y: 94, width: 90 },
]

type Link = { from: [number, number]; to: [number, number]; response?: boolean }
const links = {
  read: { from: [84, 68], to: [133, 68] },
  receipt: { from: [134, 82], to: [85, 82], response: true },
  lookup: { from: [202, 65], to: [261, 33] },
  cacheReply: { from: [262, 46], to: [203, 77], response: true },
  fetch: { from: [202, 82], to: [261, 104] },
  databaseReply: { from: [262, 117], to: [203, 92], response: true },
} satisfies Record<string, Link>
type Hop = keyof typeof links

const item = 'Product'
const emptyCache = createCache({ capacity: 2, items: [item], cacheLatencyMs: 5, databaseLatencyMs: 80 })
const firstRead = requestCache(emptyCache, item)
const repeatRead = requestCache(firstRead, item)

const frames = [
  { id: 'bypass', label: 'Bypass the cache', caption: 'The app reads the database and returns the product. The cache stays empty.',
    hops: ['read', 'fetch', 'databaseReply', 'receipt'], latency: emptyCache.config.databaseLatencyMs, databaseReads: 1 },
  { id: 'miss', label: 'First cached lookup', caption: 'The cache reports a miss. The app reads the database, fills the cache, and returns the product.',
    hops: ['read', 'lookup', 'cacheReply', 'fetch', 'databaseReply', 'lookup', 'receipt'], latency: firstRead.lastAccess!.latencyMs, databaseReads: 1 },
  { id: 'hit', label: 'Repeat lookup', caption: 'The cache returns the product to the app. The app responds to the shopper without reading the database.',
    hops: ['read', 'lookup', 'cacheReply', 'receipt'], latency: repeatRead.lastAccess!.latencyMs, databaseReads: 0 },
] as const satisfies readonly { id: string; label: string; caption: string; hops: readonly Hop[]; latency: number; databaseReads: number }[]
type Frame = (typeof frames)[number]

export function CacheRequestDiagram({ scenario, animate = false, paused = false, requestNumber = 0 }: {
  scenario: Frame['id']; animate?: boolean; paused?: boolean; requestNumber?: number
}) {
  const frame = frames.find(({ id }) => id === scenario)!
  const id = useId()
  const active = new Set<Hop>(frame.hops)
  const hopDuration = 2050 / frame.hops.length

  return (
    <svg className={styles.readDiagram} viewBox="0 0 360 150" aria-hidden="true" data-paused={paused}>
      <defs>
        <marker id={`${id}-request`} viewBox="0 0 7 8" refX="7" refY="4" markerWidth="7" markerHeight="8" orient="auto">
          <path d="m1 1 5 3-5 3" className={styles.requestHead} />
        </marker>
        <marker id={`${id}-response`} viewBox="0 0 7 8" refX="7" refY="4" markerWidth="7" markerHeight="8" orient="auto">
          <path d="m1 1 5 3-5 3" className={styles.responseHead} />
        </marker>
      </defs>
      {Object.entries(links).map(([hop, link]: [string, Link]) => (
        <line key={hop} data-hop={hop} data-active={active.has(hop as Hop)}
          className={link.response ? styles.responsePath : styles.requestPath}
          x1={link.from[0]} y1={link.from[1]} x2={link.to[0]} y2={link.to[1]}
          markerEnd={`url(#${id}-${link.response ? 'response' : 'request'})`} />
      ))}
      {nodes.map(({ label, x, y, width }) => (
        <g key={label} data-node={label}>
          <rect x={x} y={y} width={width} height="34" rx="4" />
          <text x={x + width / 2} y={y + 17} dominantBaseline="middle" textAnchor="middle">{label}</text>
        </g>
      ))}
      {animate && <g key={`${frame.id}:${requestNumber}`}>
        {frame.hops.map((hop, index) => {
          const { from, to, response }: Link = links[hop]
          return <circle key={`${hop}-${index}`} cx={from[0]} cy={from[1]} r="4" className={styles.packet}
            data-response={Boolean(response)} style={{
              '--hop-x': `${to[0] - from[0]}px`, '--hop-y': `${to[1] - from[1]}px`,
              animationDelay: `${index * hopDuration}ms`, animationDuration: `${hopDuration}ms`,
            } as CSSProperties} />
        })}
      </g>}
    </svg>
  )
}

export function CachingReadPath() {
  return (
    <LessonAnimation<Frame> title="Read one product" frames={frames} testId="caching-read-path"
      className={styles.readAnimation} stepDurationMs={2650} draw={(frame, motion) => (
        <div className={styles.readScene}>
          <CacheRequestDiagram scenario={frame.id} {...motion} />
          <div className={styles.readSummary}>
            <span><strong>{frame.latency} ms</strong> · {frame.databaseReads} {frame.databaseReads === 1 ? 'database read' : 'database reads'} this request</span>
            <span className={styles.readLegend} aria-hidden="true"><span>Request / write</span><span>Response</span></span>
          </div>
        </div>
      )} />
  )
}
