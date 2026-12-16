'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { PathfindingHeroDemo } from '@/components/pathfinding-hero-demo'
import { PrimaryNavigation } from '@/components/primary-navigation'
import { BrandWordmark } from '@/components/brand-wordmark'
import { StackMark } from '@/components/stack-mark'
import { brand } from '@/lib/brand'
import { StackQuestion } from './stack-examples'
import { TreeShowcase } from './tree-showcase'
import { StackIllustration } from './stack-illustration'
import styles from './home-stack.module.css'

const layers = ['welcome', 'learn', 'playground', 'practice'] as const
const stackSize = layers.length
const digits = Array.from({ length: stackSize + 1 }, (_, digit) => digit)
const clamp = (value: number) => Math.max(0, Math.min(stackSize, value))
const scrollRange = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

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
  const [mode, setMode] = useState<'flow' | 'desktop' | 'mobile'>('flow')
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

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 760px)')
    const desktopFit = window.matchMedia('(min-height: 760px)')
    const motionAllowed = window.matchMedia('(min-width: 320px) and (prefers-reduced-motion: no-preference)')
    const queries = [narrow, desktopFit, motionAllowed]
    const viewport = mobileViewport.current!

    function configure() {
      // Measure the small viewport so toolbar movement does not toggle the stack.
      const fits = narrow.matches ? viewport.offsetHeight >= 640 : desktopFit.matches
      setMode(motionAllowed.matches && fits ? (narrow.matches ? 'mobile' : 'desktop') : 'flow')
    }
    configure()
    const observer = new ResizeObserver(configure)
    observer.observe(viewport)
    queries.forEach(query => query.addEventListener('change', configure))
    return () => {
      observer.disconnect()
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

    let frame = 0
    let range = getRange()
    const focusedLayer = Array.from(element.children).findIndex(card => card.contains(document.activeElement))

    if (mode === 'mobile' && (focusedLayer >= 0 || currentLayer.current > 0)) {
      const restored = focusedLayer >= 0 ? focusedLayer : currentLayer.current
      window.scrollTo({ top: range * restored / stackSize, behavior: 'instant' })
    }

    function update() {
      frame = 0
      // A resize can invalidate mobile geometry before React commits flow mode.
      if (track && (!track.offsetHeight || mobileViewport.current!.offsetHeight < 640)) return
      const progress = clamp(window.scrollY / range * stackSize)
      element.style.setProperty('--stack-progress', String(progress))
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

    function resize() {
      range = getRange()
      schedule()
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('resize', resize)
      element.style.removeProperty('--stack-progress')
    }
  }, [mode])

  function move(offset: number) {
    const destination = clamp(active + offset)
    if (destination !== active) {
      const range = snapTrack.current?.offsetHeight || scrollRange()
      window.scrollTo({ top: range * destination / stackSize, behavior: 'smooth' })
    }
  }

  return (
    <div className={styles.shell} id="home" data-stack-mode={sticky ? 'sticky' : 'flow'} data-stack-scroll={mode}>
      <div ref={mobileViewport} className={styles.mobileViewport} aria-hidden="true" />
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
                <button ref={pushButton} type="button" className={styles.secondary} aria-label="Push previous layer back" aria-disabled={active === 0} onClick={() => move(-1)}>
                  stk.push() {mode === 'mobile' ? '↓' : '↑'}
                </button>
                <button ref={popButton} type="button" className={styles.secondary} aria-label={active === 3 ? 'Pop final layer' : 'Pop current layer'} aria-disabled={active === stackSize} onClick={() => move(1)}>
                  stk.pop() {mode === 'mobile' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
