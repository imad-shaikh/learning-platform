'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { SiteHeader } from '@/components/site-header'
import { loadBalancingChallenge } from '@/content/challenges/load-balancing'
import { loadBalancingModule } from '@/lib/modules'
import {
  createSimulation,
  stepSimulation,
  type RoutingStrategy,
  type SimulationConfig,
  type SimulationState,
} from '@/lib/load-balancing/simulation'
import { emptyProgress, loadProgress, saveProgress } from '@/lib/progress'

const SIMULATION_STEP_MS = 100

interface Settings {
  arrivalRatePerSecond: number
  routingStrategy: RoutingStrategy
  serviceTimeMs: number
  maxConcurrency: number
  queueCapacity: number
  serverCount: number
  weights: number[]
  failureServerId: string
}

const initialSettings: Settings = {
  arrivalRatePerSecond: 12,
  routingStrategy: 'round-robin',
  serviceTimeMs: 250,
  maxConcurrency: 2,
  queueCapacity: 5,
  serverCount: 3,
  weights: [1, 2, 1, 1],
  failureServerId: '',
}

const toConfig = (settings: Settings): SimulationConfig => ({
  arrivalRatePerSecond: settings.arrivalRatePerSecond,
  routingStrategy: settings.routingStrategy,
  servers: Array.from({ length: settings.serverCount }, (_, index) => ({
    id: `service-${index + 1}`,
    weight: settings.weights[index] ?? 1,
    serviceTimeMs: settings.serviceTimeMs,
    maxConcurrency: settings.maxConcurrency,
    queueCapacity: settings.queueCapacity,
    failureWindows: settings.failureServerId === `service-${index + 1}` ? [{ fromMs: 1000, toMs: 2500 }] : [],
  })),
})

const percent = (value: number) => `${Math.round(value * 100)}%`

export function LoadBalancingPlayground() {
  const [settings, setSettings] = useState(initialSettings)
  const config = useMemo(() => toConfig(settings), [settings])
  const [simulation, setSimulation] = useState<SimulationState>(() => createSimulation(config))
  const [running, setRunning] = useState(false)
  const [challengeComplete, setChallengeComplete] = useState(false)

  useEffect(() => {
    setSimulation(createSimulation(config))
    setRunning(false)
  }, [config])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSimulation((current) => stepSimulation(current, SIMULATION_STEP_MS))
    }, 300)
    return () => window.clearInterval(timer)
  }, [running])

  useEffect(() => {
    const stored = loadProgress(window.localStorage)
    setChallengeComplete(stored.challengeComplete)
  }, [])

  const updateSetting = <Key extends keyof Settings>(key: Key, value: Settings[Key]) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  const markChallengeComplete = () => {
    setChallengeComplete(true)
    const current = loadProgress(window.localStorage)
    saveProgress({ ...current, challengeComplete: true }, window.localStorage)
  }

  return (
    <div className="page-shell">
      <SiteHeader active="Playground" />
      <main className="app-page">
        <div className="app-shell simulation-shell">
          <aside className="app-sidebar simulation-sidebar">
            <p className="eyebrow">Playground</p>
            <h1>Make the tradeoffs visible.</h1>
            <p>Run a deterministic model of request arrivals, routing, queues, capacity, and failure recovery.</p>

            <div className="simulation-controls" aria-label="Simulation configuration">
              <label>Routing strategy<select value={settings.routingStrategy} onChange={(event) => updateSetting('routingStrategy', event.target.value as RoutingStrategy)}><option value="round-robin">Round robin</option><option value="weighted-round-robin">Weighted round robin</option><option value="least-connections">Least connections</option></select></label>
              <label>Arrival rate <output>{settings.arrivalRatePerSecond} req/s</output><input type="range" min="1" max="40" value={settings.arrivalRatePerSecond} onChange={(event) => updateSetting('arrivalRatePerSecond', Number(event.target.value))} /></label>
              <label>Service time <output>{settings.serviceTimeMs} ms</output><input type="range" min="100" max="1000" step="50" value={settings.serviceTimeMs} onChange={(event) => updateSetting('serviceTimeMs', Number(event.target.value))} /></label>
              <label>Servers <output>{settings.serverCount}</output><input type="range" min="1" max="4" value={settings.serverCount} onChange={(event) => updateSetting('serverCount', Number(event.target.value))} /></label>
              <label>Active slots/server <output>{settings.maxConcurrency}</output><input type="range" min="1" max="5" value={settings.maxConcurrency} onChange={(event) => updateSetting('maxConcurrency', Number(event.target.value))} /></label>
              <label>Queue slots/server <output>{settings.queueCapacity}</output><input type="range" min="0" max="12" value={settings.queueCapacity} onChange={(event) => updateSetting('queueCapacity', Number(event.target.value))} /></label>
              <label>Simulated failure<select value={settings.failureServerId} onChange={(event) => updateSetting('failureServerId', event.target.value)}><option value="">No failure</option>{Array.from({ length: settings.serverCount }, (_, index) => <option key={index} value={`service-${index + 1}`}>Service {String(index + 1).padStart(2, '0')} at 1s</option>)}</select></label>
            </div>

            <div className="server-weight-controls">
              <p className="eyebrow">Relative weights</p>
              {config.servers.map((server, index) => <label key={server.id}>{server.id.replace('service-', 'Service ')}<input type="number" min="1" max="5" value={settings.weights[index] ?? 1} onChange={(event) => setSettings((current) => ({ ...current, weights: current.weights.map((weight, weightIndex) => weightIndex === index ? Number(event.target.value) : weight) }))} /></label>)}
            </div>
          </aside>

          <section className="app-main simulation-main" aria-labelledby="simulation-title">
            <div className="app-toolbar"><div><span className="status-dot" aria-hidden="true" /> <span>{running ? 'Simulation running' : 'Paused'}</span></div><span className="muted-label">No data is sent anywhere</span></div>
            <div className="app-heading"><p className="eyebrow">Load balancing module</p><h2 id="simulation-title">A request finds a healthy path.</h2><p>Simulated time advances by exactly 100 ms per step. Animation speed does not change the model’s clock.</p></div>
            <div className="module-path-links" aria-label="Load balancing module links"><Link href={`/learn/${loadBalancingModule.articleId}`} className="text-link">Read the lesson <span aria-hidden="true">↗</span></Link><Link href={loadBalancingModule.practiceHref} className="text-link">Review questions <span aria-hidden="true">↗</span></Link><Link href="/playground/caching" className="text-link">Try caching <span aria-hidden="true">↗</span></Link></div>

            <div className="metric-grid" aria-label="Simulation metrics">
              <div><span>Simulated time</span><strong>{(simulation.timeMs / 1000).toFixed(1)}s</strong></div>
              <div><span>Throughput</span><strong>{simulation.metrics.throughputPerSecond.toFixed(1)} req/s</strong></div>
              <div><span>Average latency</span><strong>{simulation.metrics.averageLatencyMs.toFixed(0)} ms</strong></div>
              <div><span>Dropped</span><strong>{simulation.metrics.dropped}</strong></div>
            </div>

            <div className="topology topology-live" aria-label="Live load balancer topology">
              <div className="topology-group"><div className="topology-node topology-node-client"><strong>Client traffic</strong><small>{simulation.metrics.generated} generated</small></div><span className="topology-arrow" aria-hidden="true">→</span><div className="topology-node topology-node-balancer"><strong>{settings.routingStrategy.replaceAll('-', ' ')}</strong><small>router</small></div><span className="topology-arrow" aria-hidden="true">→</span><div className="topology-node topology-node-service"><strong>{simulation.metrics.inFlight} active</strong><small>{simulation.metrics.queued} queued</small></div></div>
              <div className="server-status-grid">{simulation.servers.map((server) => <div key={server.config.id} className={`server-status ${server.status === 'failed' ? 'server-status-failed' : ''}`}><div><strong>{server.config.id.replace('service-', 'Service ')}</strong><span className="server-health">{server.status}</span></div><span>{server.active.length} active · {server.queue.length} queued</span><div className="utilization-bar"><span style={{ width: percent(simulation.metrics.utilizationByServer[server.config.id] ?? 0) }} /></div><small>{percent(simulation.metrics.utilizationByServer[server.config.id] ?? 0)} utilized</small></div>)}</div>
            </div>

            <div className="app-control-row simulation-actions"><button type="button" className="button button-primary" onClick={() => setRunning((current) => !current)}>{running ? 'Pause' : 'Play'}</button><button type="button" className="button button-secondary" onClick={() => setSimulation(createSimulation(config))}>Reset</button><button type="button" className="button button-secondary" onClick={() => setSimulation((current) => stepSimulation(current, SIMULATION_STEP_MS))} disabled={running}>Step 100 ms</button></div>
            <p className="simulation-note">Generated {simulation.metrics.generated} · Completed {simulation.metrics.completed} · In flight {simulation.metrics.inFlight} · Queued {simulation.metrics.queued} · Dropped {simulation.metrics.dropped} · Average utilization {percent(simulation.metrics.averageUtilization)}</p>

            <section className="challenge-card" aria-labelledby="challenge-title">
              <p className="eyebrow">Engineering challenge</p>
              <h3 id="challenge-title">{loadBalancingChallenge.title}</h3>
              <p>{loadBalancingChallenge.prompt}</p>
              <ul>{loadBalancingChallenge.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
              <button type="button" className="button button-secondary" onClick={markChallengeComplete}>{challengeComplete ? 'Challenge marked complete' : 'Mark challenge complete'}</button>
            </section>
          </section>
        </div>
      </main>
    </div>
  )
}
