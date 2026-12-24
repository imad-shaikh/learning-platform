'use client'

import { ChevronDown } from '@/shared/ui/control-icons'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { topics } from '@/content/topics'
import { loadModuleProgress, questionProgress, type ModuleProgress } from '@/features/assessment/progress'
import { browserProgressStorage, subscribeBrowserProgress } from '@/features/assessment/progress-storage'
import type { LearningModuleLink, LearningModuleSummary } from '@/content/modules'
import practiceStyles from './practice-navigation.module.css'

type NavigatorKind = 'visualizer' | 'practice'

type ModuleContentNavigatorProps = {
  currentModuleId: string
  compact?: boolean
} & ({ kind: 'visualizer'; modules: LearningModuleLink[] } | { kind: 'practice'; modules: LearningModuleSummary[] })

const preferenceKey = (kind: NavigatorKind) => `stackwise:${kind}-navigator-collapsed`

function hrefFor(module: LearningModuleLink, kind: NavigatorKind) {
  return kind === 'visualizer' ? module.simulationHref : module.practiceHref
}

function itemDescription(module: LearningModuleLink | LearningModuleSummary, progress?: ModuleProgress) {
  if (!('questionIds' in module)) return module.description

  const { attempted, correct } = questionProgress(progress, module.questionIds)
  if (attempted === 0) return `${module.questionIds.length} questions · Start`
  if (attempted >= module.questionIds.length) return `${attempted} of ${module.questionIds.length} · ${correct} correct · Review`
  return `${attempted} of ${module.questionIds.length} · ${correct} correct · Continue`
}

export function ModuleContentNavigator({ modules, currentModuleId, kind, compact = false }: ModuleContentNavigatorProps) {
  const availableModules = useMemo(() => modules.filter((module) => hrefFor(module, kind)), [kind, modules])
  const currentModule = availableModules.find((module) => module.id === currentModuleId) ?? availableModules[0]
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [preferenceLoaded, setPreferenceLoaded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [progressByModule, setProgressByModule] = useState<Record<string, ModuleProgress>>({})
  const mobileWasOpen = useRef(false)
  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const mobileSearchRef = useRef<HTMLInputElement>(null)
  const mobileDrawerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(preferenceKey(kind)) === 'true')
    } catch {
      // Navigation preferences are optional when browser storage is blocked.
      setCollapsed(false)
    }
    setPreferenceLoaded(true)
  }, [kind])

  useEffect(() => {
    if (kind !== 'practice') return

    function readProgress() {
      setProgressByModule(Object.fromEntries(
        availableModules.map((module) => [module.id, loadModuleProgress(module.id, browserProgressStorage())]),
      ))
    }

    readProgress()
    return subscribeBrowserProgress(readProgress)
  }, [availableModules, kind])

  useEffect(() => {
    if (!preferenceLoaded) return
    try {
      window.localStorage.setItem(preferenceKey(kind), String(collapsed))
    } catch { /* Keep the current in-memory preference. */ }
  }, [collapsed, kind, preferenceLoaded])

  useEffect(() => {
    if (mobileOpen) {
      mobileWasOpen.current = true
      mobileSearchRef.current?.focus()
    } else if (mobileWasOpen.current) {
      mobileWasOpen.current = false
      mobileTriggerRef.current?.focus()
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
      if (event.key !== 'Tab') return

      const drawer = mobileDrawerRef.current
      if (!drawer) return
      const focusable = Array.from(drawer.querySelectorAll<HTMLElement>('button, input, summary, a[href]')).filter((element) => !element.hasAttribute('disabled') && element.getClientRects().length > 0)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  const filteredModules = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return availableModules
    return availableModules.filter((module) => {
      const topicLabels = module.topicSlugs.map((slug) => topics.find((topic) => topic.slug === slug)?.label ?? slug)
      return `${module.title} ${module.description} ${topicLabels.join(' ')}`.toLowerCase().includes(normalized)
    })
  }, [availableModules, query])

  const groups = topics.map((topic) => ({
    ...topic,
    // Use the registry's first topic as the browse group so multi-topic modules
    // remain discoverable without appearing as duplicate links.
    modules: filteredModules.filter((module) => module.topicSlugs[0] === topic.slug),
  })).filter((group) => group.modules.length > 0)

  const renderItems = (mobile = false) => (
    <div className="content-navigator-groups">
      {groups.map((group) => {
        const items = (
          <div className="content-navigator-items">
            {group.modules.map((module) => {
              const active = module.id === currentModule?.id
              return (
                <Link key={module.id} href={hrefFor(module, kind)!} prefetch={false}
                  className={active ? 'content-navigator-item content-navigator-item-active' : 'content-navigator-item'}
                  aria-current={active ? 'page' : undefined} onClick={mobile ? () => setMobileOpen(false) : undefined}>
                  <span>{module.title}</span>
                  {kind === 'practice' && !compact && <small>{itemDescription(module, progressByModule[module.id])}</small>}
                </Link>
              )
            })}
          </div>
        )
        if (kind === 'practice') {
          const expanded = Boolean(query.trim()) || group.modules.some((module) => module.id === currentModuleId)
          return (
            <details className={practiceStyles.navigatorGroup} key={group.slug} open={expanded}>
              <summary><ChevronDown /><span>{group.label}</span>{!compact && <small>{group.modules.length}</small>}</summary>
              {items}
            </details>
          )
        }
        return (
          <section className="content-navigator-group" key={group.slug} aria-labelledby={`${kind}-${group.slug}-heading`}>
            <h3 id={`${kind}-${group.slug}-heading`}>{group.label}</h3>
            {items}
          </section>
        )
      })}
      {groups.length === 0 ? <p className="content-navigator-empty">No matching {kind === 'visualizer' ? 'visualizers' : 'question banks'}.</p> : null}
    </div>
  )

  return (
    <>
      <aside className={`${collapsed ? 'content-navigator content-navigator-collapsed' : 'content-navigator'} ${kind === 'practice' ? practiceStyles.navigator : ''}`} aria-label={kind === 'visualizer' ? 'Visualizer navigator' : 'Question-bank navigator'}>
        {collapsed ? (
          <button type="button" className="content-navigator-expand" onClick={() => setCollapsed(false)} aria-label={`Expand ${kind} navigator`} aria-expanded={false}>
            <span aria-hidden="true">›</span>
          </button>
        ) : (
          <>
            <div className="content-navigator-heading">
              <div>{kind === 'practice' && !compact && <span className="eyebrow">Browse</span>}<h2>{kind === 'visualizer' ? 'Visualizers' : 'Question banks'}</h2></div>
              <button type="button" className="content-navigator-collapse" onClick={() => setCollapsed(true)} aria-label={`Collapse ${kind} navigator`} aria-expanded={true}>‹</button>
            </div>
            <label className="content-navigator-search">
              <span className="sr-only">Search {kind === 'visualizer' ? 'visualizers' : 'question banks'}</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={kind === 'visualizer' ? 'Search visualizers' : 'Search question banks'} type="search" />
            </label>
            {renderItems()}
          </>
        )}
      </aside>

      <div className="content-navigator-mobile">
        <button ref={mobileTriggerRef} type="button" className="content-navigator-mobile-trigger" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-haspopup="dialog">
          {kind === 'visualizer' ? <strong>Switch visualizer</strong> : <span>{!compact && <span className="eyebrow">Question bank</span>}<strong>{currentModule?.title ?? 'Choose one'}</strong></span>}
          <ChevronDown />
        </button>
        {mobileOpen ? (
          <div className="content-navigator-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileOpen(false) }}>
            <section ref={mobileDrawerRef} className="content-navigator-drawer" role="dialog" aria-modal="true" aria-label={kind === 'visualizer' ? 'Choose a visualizer' : 'Choose a question bank'}>
              <div className="content-navigator-heading"><div>{!compact && <span className="eyebrow">Browse</span>}<h2>{kind === 'visualizer' ? 'Visualizers' : 'Question banks'}</h2></div><button type="button" className="content-navigator-close" onClick={() => setMobileOpen(false)} aria-label="Close navigator">×</button></div>
              <label className="content-navigator-search"><span className="sr-only">Search {kind === 'visualizer' ? 'visualizers' : 'question banks'}</span><input ref={mobileSearchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={kind === 'visualizer' ? 'Search visualizers' : 'Search question banks'} type="search" /></label>
              {renderItems(true)}
            </section>
          </div>
        ) : null}
      </div>
    </>
  )
}
