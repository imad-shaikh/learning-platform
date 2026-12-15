import { useId } from 'react'
import type { ExperimentFrame, Strategy, Wire } from '@/lib/caching/experiment'
import styles from './caching-playground.module.css'

const asidePaths: Partial<Record<Wire, string>> = {
  clientOut: 'M105 84 H175', clientIn: 'M175 106 H105', cacheOut: 'M275 83 L445 33',
  cacheIn: 'M445 54 L275 100', appDb: 'M275 107 L445 143', dbApp: 'M445 166 L275 123',
}
const layerPaths: Partial<Record<Wire, string>> = {
  clientOut: 'M109 84 H166', clientIn: 'M166 106 H109', cacheOut: 'M270 84 H327',
  cacheIn: 'M327 106 H270', cacheDb: 'M437 84 H494', dbCache: 'M494 106 H437',
}

export function CachingExperimentDiagram({ strategy, frame, active, paused, slots, duration, stepKey }: {
  strategy: Strategy; frame?: ExperimentFrame; active: boolean; paused: boolean
  slots: string; duration: number; stepKey: string
}) {
  const id = useId()
  const aside = strategy === 'aside'
  const geometry = aside ? [[5,65,100],[175,65,100],[445,9,145],[445,121,145]]
    : [[5,65,104],[166,65,104],[327,65,110],[494,65,120]]
  const paths = aside ? asidePaths : layerPaths
  const labels = [frame?.acknowledged ? 'Received' : active ? 'Waiting' : 'Ready',
    active ? 'Processing' : 'Ready', slots, frame?.pending ? 'Update pending' : 'Backing store']
  return <svg role="img" aria-label="Cache architecture" viewBox="0 0 620 190" className={styles.diagram} data-paused={paused}>
    <defs>
      {['idle','active'].map((mode) => <marker key={mode} id={`${id}-${mode}`} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
        <path d="M0 0L6 3 0 6" fill="none" stroke={mode === 'active' ? 'var(--success)' : 'var(--muted-foreground)'} />
      </marker>)}
    </defs>
    {Object.entries(paths).map(([wire,d]) => <path key={wire} d={d} className={styles.wire}
      data-wire={wire} data-active={frame?.wire === wire} markerEnd={`url(#${id}-${frame?.wire === wire ? 'active' : 'idle'})`} />)}
    {['Client','App','Cache','Database'].map((name,i) => {
      const [x,y,w] = geometry[i]
      return <g key={name} data-node={name}>
        <rect x={x} y={y} width={w} height="60" rx="5" />
        <text x={x+w/2} y={y+25}>{name}</text>
        <text className={styles.nodeState} x={x+w/2} y={y+44}>{labels[i]}</text>
      </g>
    })}
    {frame && paths[frame.wire] && <circle key={stepKey} className={styles.packet} r="4"
      style={{ offsetPath: `path("${paths[frame.wire]}")`, animationDuration: `${duration - 80}ms` }} />}
  </svg>
}
