'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { PathfindingHeroDemo } from '@/features/home/pathfinding-hero-demo'
import { PrimaryNavigation } from '@/shared/site/primary-navigation'
import { BrandWordmark } from '@/shared/site/brand-wordmark'
import { StackMark } from '@/shared/site/stack-mark'
import { brand } from '@/shared/site/brand'
import { StackQuestion } from './stack-examples'
import { TreeShowcase } from './tree-showcase'
import { StackIllustration } from './stack-illustration'
import styles from './home-stack.module.css'

const layers = ['welcome', 'learn', 'playground', 'practice'] as const
const stackSize = layers.length
const digits = Array.from({ length: stackSize + 1 }, (_, digit) => digit)
const clamp = (value: number) => Math.max(0, Math.min(stackSize, value))
const scrollRange = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
const showDiagnostics = process.env.NEXT_PUBLIC_STACK_DIAGNOSTICS === '1'

type StackMode = 'flow' | 'desktop' | 'mobile'

type StackDiagnostics = {
  layout: string
  visual: string
  usableHeight: number
  reducedMotion: boolean
  fallback: string
}

function StackLayer({ index, inactive, children }: { index: number; inactive: boolean; children: ReactNode }) {
  const id = layers[index]
  const style = { '--layer-index': index, zIndex: stackSize - index } as CSSProperties

  return (
    <article
      id={id}
      className={styles.layer}
      style={style}
      aria-labelledby={`${id}-title`}
      aria-hidden={inactive || undefined}
      inert={inactive}
    >
      <span className={styles.layerMark} aria-hidden="true">0{stackSize - index} / {id.toUpperCase()}</span>
      {children}
    </article>
  )
}

function PillarCopy({
  index, title, children, action,
}: { index: 1 | 2 | 3; title: string; children: string; action: string }) {
  const { label, href } = brand.nav[index - 1]
  return (
    <div>
      <div className={styles.kicker}>{label}</div>
      <h2 className={styles.headline} id={`${layers[index]}-title`}>{title}</h2>
      <p className={styles.description}>{children}</p>
      <Link href={href} prefetch={false} className={styles.action}>{action} <span aria-hidden="true">↗</span></Link>
    </div>
  )
}

export function HomeStack() {
  const [mode, setMode] = useState<StackMode>('flow')
  const [diagnostics, setDiagnostics] = useState<StackDiagnostics | null>(null)
  const sticky = mode !== 'flow'
  const [active, setActive] = useState(0)
  const remaining = stackSize - active
  const surface = useRef<HTMLDivElement>(null)
  const mobileViewport = useRef<HTMLDivElement>(null)
  const snapTrack = useRef<HTMLDivElement>(null)
  const popButton = useRef<HTMLButtonElement>(null)
  const pushButton = useRef<HTMLButtonElement>(null)
  const currentLayer = useRef(0)
  const previousMode = useRef(mode)
  const mobileMove = useRef<((offset: number) => void) | null>(null)
  const [requested, setRequested] = useState<number | null>(null)
  const destination = mode === 'mobile' ? requested ?? active : active

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 760px)')
    const portrait = window.matchMedia('(orientation: portrait)')
    const desktopFit = window.matchMedia('(min-height: 760px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const queries = [narrow, portrait, desktopFit, reducedMotion]

    function configure() {
      const fallback = reducedMotion.matches ? 'Reduced motion is enabled'
        : narrow.matches && !portrait.matches ? 'Landscape viewport'
        : !narrow.matches && !desktopFit.matches ? 'Desktop viewport is shorter than 760px'
        : ''
      setMode(fallback ? 'flow' : narrow.matches ? 'mobile' : 'desktop')

      if (showDiagnostics) {
        const visual = window.visualViewport
        setDiagnostics({
          layout: `${window.innerWidth} × ${window.innerHeight}`,
          visual: visual ? `${Math.round(visual.width)} × ${Math.round(visual.height)}` : 'Unavailable',
          usableHeight: mobileViewport.current!.offsetHeight,
          reducedMotion: reducedMotion.matches,
          fallback: fallback || 'None',
        })
      }
    }
    configure()
    queries.forEach(query => query.addEventListener('change', configure))
    const observer = showDiagnostics ? new ResizeObserver(configure) : null
    if (observer) {
      observer.observe(mobileViewport.current!)
      window.addEventListener('resize', configure)
      window.visualViewport?.addEventListener('resize', configure)
    }
    return () => {
      observer?.disconnect()
      if (observer) {
        window.removeEventListener('resize', configure)
        window.visualViewport?.removeEventListener('resize', configure)
      }
      queries.forEach(query => query.removeEventListener('change', configure))
    }
  }, [])

  useEffect(() => {
    const element = surface.current!
    const track = mode === 'mobile' ? snapTrack.current! : null
    const getRange = () => track?.offsetHeight || scrollRange()
    const previous = previousMode.current
    previousMode.current = mode

    if (mode === 'flow') {
      if (previous === 'mobile' && currentLayer.current) {
        const card = element.children[currentLayer.current]
        const focused = document.activeElement
        if (focused && card?.contains(focused)) {
          focused.scrollIntoView({ block: 'center' })
        } else {
          card?.scrollIntoView({ block: 'start' })
        }
      }
      return
    }

    // Only one path drives the card transforms. Keep the scroll handler for
    // focus, button travel and the visible layer on every browser.
    const nativeMotion = track && CSS.supports('animation-timeline: scroll(root block)') &&
      CSS.supports('animation-range: -75% 25%')
    if (nativeMotion) element.setAttribute('data-scroll-driven', '')

    let frame = 0
    let range = getRange()
    let pending: number | null = null
    let lastFrame = 0
    const focusedLayer = Array.from(element.children).findIndex(card => card.contains(document.activeElement))

    if (mode === 'mobile' && (focusedLayer >= 0 || currentLayer.current > 0)) {
      const restored = focusedLayer >= 0 ? focusedLayer : currentLayer.current
      window.scrollTo({ top: range * restored / stackSize, behavior: 'instant' })
    }

    function update(time = performance.now()) {
      frame = 0
      if (!range) return
      let position = window.scrollY
      if (pending !== null) {
        // Integrate button travel in the same frame as the transforms. Retarget
        // from the current position without resetting an easing timeline.
        const target = range * pending / stackSize
        const delta = target - position
        const elapsed = Math.min(50, Math.max(0, time - lastFrame))
        lastFrame = time
        const step = Math.sign(delta) * Math.max(1, Math.abs(delta) * (1 - Math.exp(-elapsed / 80)))
        const done = Math.abs(delta - step) <= 1 || Math.abs(delta) <= 1
        position = done ? target : position + step
        window.scrollTo({ top: position, behavior: 'instant' })
        if (done) cancelMobileMove()
        else schedule()
      }
      const progress = clamp(position / range * stackSize)
      if (!nativeMotion) element.style.setProperty('--stack-progress', String(progress))
      const next = Math.round(progress)

      if (next !== currentLayer.current) {
        // Native scrolling can put a focused interaction on a card that just left the stack.
        const departingLayer = element.children[currentLayer.current]
        if (departingLayer?.contains(document.activeElement)) {
          const control = next === stackSize ? pushButton : popButton
          control.current?.focus({ preventScroll: true })
        }
        currentLayer.current = next
        setActive(next)
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function cancelMobileMove() {
      if (pending === null) return
      pending = null
      track?.removeAttribute('data-moving')
      setRequested(null)
    }

    function requestMove(offset: number) {
      const from = pending ?? Math.round(clamp(window.scrollY / range * stackSize))
      const next = clamp(from + offset)
      if (next === from) return
      if (pending === null) {
        // Native snapping resumes on arrival or as soon as a swipe takes over.
        track?.setAttribute('data-moving', '')
        lastFrame = performance.now()
      }
      pending = next
      setRequested(next)
      schedule()
    }

    function cancelScrollKey(event: KeyboardEvent) {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) cancelMobileMove()
    }

    function restore() {
      cancelMobileMove()
      resize()
    }

    function resize() {
      range = getRange()
      schedule()
    }

    // Refresh geometry before a resize-triggered scroll can shift focus to another card.
    window.addEventListener('resize', resize)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    if (track) {
      mobileMove.current = requestMove
      window.addEventListener('pageshow', restore)
      document.addEventListener('visibilitychange', restore)
      window.addEventListener('touchmove', cancelMobileMove, { passive: true })
      window.addEventListener('keydown', cancelScrollKey)
      window.addEventListener('wheel', cancelMobileMove, { passive: true })
    } else {
      window.visualViewport?.addEventListener('resize', resize)
    }
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('resize', resize)
      if (track) {
        cancelMobileMove()
        mobileMove.current = null
        window.removeEventListener('pageshow', restore)
        document.removeEventListener('visibilitychange', restore)
        window.removeEventListener('keydown', cancelScrollKey)
        window.removeEventListener('touchmove', cancelMobileMove)
        window.removeEventListener('wheel', cancelMobileMove)
      }
      element.removeAttribute('data-scroll-driven')
      element.style.removeProperty('--stack-progress')
    }
  }, [mode])

  function move(offset: number) {
    if (mode === 'mobile') {
      mobileMove.current?.(offset)
      return
    }
    const next = clamp(active + offset)
    if (next !== active) window.scrollTo({ top: scrollRange() * next / stackSize, behavior: 'smooth' })
  }

  return (
    <div className={styles.shell} id="home" data-stack-mode={sticky ? 'sticky' : 'flow'} data-stack-scroll={mode} data-stack-diagnostics={showDiagnostics || undefined}>
      {showDiagnostics && <div ref={mobileViewport} className={styles.mobileViewport} aria-hidden="true" />}
      {mode === 'mobile' && (
        <div ref={snapTrack} className={styles.snapTrack} aria-hidden="true">
          {digits.map(digit => <span key={digit} style={{ top: `${digit / stackSize * 100}%` }} />)}
        </div>
      )}
      <Link prefetch={false} className={styles.skip} href="/learn">Skip introduction and browse lessons</Link>
      <header className={styles.header}>
        <a className={styles.brand} href="#home" aria-label={`${brand.name} home`}><StackMark /><BrandWordmark /></a>
        <PrimaryNavigation className={styles.navigation} />
      </header>

      <main className={styles.deck} aria-label="Interactive homepage stack">
        <div className={styles.stage}>
          {sticky && (
            <div className={styles.deckHead}>
              <span className={styles.state}>{active === stackSize ? 'stk = [ ]' : `stk.peek() → ${layers[active]}`}</span>
              <div className={styles.depthReadout}>
                <span className={styles.state} aria-live="polite" aria-atomic="true">
                  len(stk) ={' '}
                  <span className={styles.digit}>
                    <span className={styles.digitValue}>{remaining}</span>
                    <span className={styles.digitWindow} aria-hidden="true">
                      <span className={styles.digitReel} style={{ '--digit': remaining } as CSSProperties}>
                        {digits.map((digit) => <span key={digit} data-digit={digit} />)}
                      </span>
                    </span>
                  </span>
                </span>
                <div className={styles.depth} aria-hidden="true">
                  {layers.map((layer, i) => <span key={layer} data-on={i < remaining} />)}
                </div>
              </div>
            </div>
          )}
          <div className={styles.layers} ref={surface}>
            <StackLayer index={0} inactive={sticky && active !== 0}>
              <div>
                <h1 id="welcome-title"><BrandWordmark /></h1>
                <p className={styles.intro}>Learn the stack.</p>
                <p className={styles.description}>From algorithms to systems, networking, and AI. Learn the ideas, run experiments, and test yourself.</p>
              </div>
              <div className={styles.object}><StackIllustration /></div>
            </StackLayer>
            <StackLayer index={1} inactive={sticky && active !== 1}>
              <PillarCopy index={1} title="Understand how things work." action="Browse lessons">
                Explore computer science through clear explanations, visual examples, and the reasoning behind them.
              </PillarCopy>
              <TreeShowcase active={!sticky || active === 1} />
            </StackLayer>
            <StackLayer index={2} inactive={sticky && active !== 2}>
              <PillarCopy index={2} title="See the logic in action." action="Open the playground">
                Run algorithms and simulations, change inputs, and see how different choices change the result.
              </PillarCopy>
              <div className={`${styles.object} ${styles.interactive}`}><PathfindingHeroDemo /></div>
            </StackLayer>
            <StackLayer index={3} inactive={sticky && active !== 3}>
              <PillarCopy index={3} title="Test your understanding." action="Open practice">
                Solve questions across computer science. Trace algorithms, predict outcomes, and learn from mistakes.
              </PillarCopy>
              <StackQuestion />
            </StackLayer>
            <div className={styles.empty} hidden={sticky && active !== stackSize}>
              <span aria-hidden="true">[ ]</span>
            </div>
          </div>
          <p className="sr-only" role="status">{(!sticky || active === stackSize) && 'Stack empty'}</p>

          {sticky && (
            <div className={styles.controls}>
              <p className={styles.scrollHint} aria-hidden="true">{mode === 'mobile'
                ? <><b>↑</b> Pop · ↓ Push</>
                : <><b>↓</b> Pop · ↑ Push</>}</p>
              <div className={styles.controlGroup}>
                <button ref={pushButton} type="button" className={styles.secondary} aria-label="Push previous layer back" aria-disabled={destination === 0} onClick={() => move(-1)}>
                  stk.push() {mode === 'mobile' ? '↓' : '↑'}
                </button>
                <button ref={popButton} type="button" className={styles.secondary} aria-label={destination === 3 ? 'Pop final layer' : 'Pop current layer'} aria-disabled={destination === stackSize} onClick={() => move(1)}>
                  stk.pop() {mode === 'mobile' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      {showDiagnostics && (
        <details className={styles.diagnostics}>
          <summary>Stack diagnostics · {diagnostics ? mode : 'Waiting for JavaScript'}</summary>
          {diagnostics ? (
            <div>
              <div>Layout viewport {diagnostics.layout} CSS px</div>
              <div>Visual viewport {diagnostics.visual}{diagnostics.visual !== 'Unavailable' && ' CSS px'}</div>
              <div>Small viewport height after safe-area insets {diagnostics.usableHeight} CSS px</div>
              <div>Reduced motion {diagnostics.reducedMotion ? 'reduce' : 'no-preference'}</div>
              <div>Stack mode {mode}</div>
              <div>Fallback {diagnostics.fallback}</div>
            </div>
          ) : <div>Fallback Document flow until homepage JavaScript starts.</div>}
        </details>
      )}
    </div>
  )
}
