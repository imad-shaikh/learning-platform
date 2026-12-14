'use client'

import { useId, useState, type CSSProperties } from 'react'
import { cachingStrategies, type StrategyFrame } from '@/lib/caching/strategy-traces'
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

const requestHops = {
  bypass: ['read', 'fetch', 'databaseReply', 'receipt'],
  miss: ['read', 'lookup', 'cacheReply', 'fetch', 'databaseReply', 'lookup', 'receipt'],
  hit: ['read', 'lookup', 'cacheReply', 'receipt'],
} as const satisfies Record<string, readonly Hop[]>

function CacheDiagramNode({ name, label, x, y, width, state, active }: {
  name: string
  label: string
  x: number
  y: number
  width: number
  state?: string
  active?: boolean
}) {
  return (
    <g data-node={name} data-active={active}>
      <rect x={x} y={y} width={width} height={state ? 66 : 34} rx={state ? 8 : 4} />
      <text x={x + width / 2} y={y + (state ? 25 : 17)} dominantBaseline={state ? undefined : 'middle'} textAnchor="middle">{label}</text>
      {state && <text className={styles.actorState} x={x + width / 2} y={y + 48}>{state}</text>}
    </g>
  )
}

export function CacheRequestDiagram({ scenario, animate = false, paused = false, requestNumber = 0 }: {
  scenario: keyof typeof requestHops; animate?: boolean; paused?: boolean; requestNumber?: number
}) {
  const hops = requestHops[scenario]
  const id = useId()
  const active = new Set<Hop>(hops)
  const hopDuration = 2050 / hops.length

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
      {nodes.map(({ label, ...box }) => <CacheDiagramNode key={label} name={label} label={label} {...box} />)}
      {animate && <g key={`${scenario}:${requestNumber}`}>
        {hops.map((hop, index) => {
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

const strategyWires: Record<StrategyFrame['wire'], string> = {
  'app-cache': 'M158 101 L245 101', 'cache-app': 'M245 118 L158 118',
  'app-db': 'M149 147 Q320 218 462 147', 'db-app': 'M462 158 Q310 237 149 158',
  'cache-db': 'M375 101 L462 101', 'db-cache': 'M462 118 L375 118',
}

function CacheStrategyDiagram({ frame, animate, paused }: {
  frame: StrategyFrame
  animate: boolean
  paused: boolean
}) {
  const id = useId()
  const actors = [
    { id: 'app', title: 'Application', state: frame.app, x: 18, width: 140 },
    { id: 'cache', title: 'Cache layer', state: frame.cache, x: 245, width: 130 },
    { id: 'db', title: 'Database', state: frame.database, x: 462, width: 140 },
  ]
  return (
    <svg className={styles.strategyDiagram} viewBox="0 20 620 210" role="img" data-paused={paused}
      aria-label={`Application: ${frame.app}; cache: ${frame.cache}; database: ${frame.database}.`}>
      <defs>
        <marker id={`${id}-idle`} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6" className={styles.idleHead} />
        </marker>
        <marker id={`${id}-active`} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6" className={styles.activeHead} />
        </marker>
      </defs>
      {Object.entries(strategyWires).map(([wire, path]) => (
        <path key={wire} d={path} data-wire={wire} data-active={wire === frame.wire}
          className={styles.strategyWire} markerEnd={`url(#${id}-${wire === frame.wire ? 'active' : 'idle'})`} />
      ))}
      {actors.map(({ id, title, ...actor }) => (
        <CacheDiagramNode key={id} name={id} label={title} y={77} {...actor} active={frame.wire.endsWith(`-${id}`)} />
      ))}
      {animate && <circle key={frame.id} r="4" className={styles.strategyPacket}
        style={{ offsetPath: `path("${strategyWires[frame.wire]}")` }} />}
    </svg>
  )
}

export function CachingReadPath() {
  const [selected, setSelected] = useState(0)
  const { id, title, kind, frames } = cachingStrategies[selected]
  return (
    <div className={styles.strategyPanel}>
      <div role="group" aria-label="Caching strategy" className={styles.strategyTabs}>
        {cachingStrategies.map(({ id, title }, index) => (
          <button key={id} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{title}</button>
        ))}
      </div>
      <LessonAnimation key={id} title={title} frames={frames} testId="caching-read-path" traceKind={kind} stepDurationMs={2200}
        draw={(frame, motion) => <CacheStrategyDiagram frame={frame} {...motion} />} />
    </div>
  )
}
