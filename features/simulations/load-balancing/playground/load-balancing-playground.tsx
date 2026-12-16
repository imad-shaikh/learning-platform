'use client'

import { browserProgressStorage } from '@/features/assessment/progress-storage'
import { useEffect, useMemo, useState } from 'react'
import { SimulationFlow, SimulationMetrics, SimulationStage } from '@/features/playground/simulation-stage'
import stageStyles from '../../../playground/simulation-stage.module.css'
import styles from './load-balancing-playground.module.css'
import { VisualizerWorkspace } from '@/features/playground/visualizer-workspace'
import { loadBalancingChallenge } from '@/content/challenges/load-balancing'
import type { VisualizerData } from '@/content/modules'
import {
  createSimulation,
  stepSimulation,
  type RoutingStrategy,
  type SimulationConfig,
  type SimulationState,
} from '@/features/simulations/load-balancing/engine/simulation'
import { emptyProgress, loadProgress, saveProgress } from '@/features/assessment/progress'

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

export function LoadBalancingPlayground(data: VisualizerData) {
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
    const stored = loadProgress(browserProgressStorage())
    setChallengeComplete(stored.challengeComplete)
  }, [])

  const updateSetting = <Key extends keyof Settings>(key: Key, value: Settings[Key]) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  const resetSimulation = () => {
    setRunning(false)
    setSimulation(createSimulation(config))
  }

  const markChallengeComplete = () => {
    setChallengeComplete(true)
    const current = loadProgress(browserProgressStorage())
    saveProgress({ ...current, challengeComplete: true }, browserProgressStorage())
  }

  const { metrics, servers, timeMs } = simulation
  const strategyName = {
    'round-robin': 'Round robin',
    'weighted-round-robin': 'Weighted round robin',
    'least-connections': 'Least connections',
  }[settings.routingStrategy]

  return (
    <VisualizerWorkspace title="Load Balancing Simulator" {...data}>
      <SimulationStage
        toolbar={<>
          <div className={stageStyles.actions}>
            <label className={`simulation-controls ${stageStyles.field} ${styles.primary}`}>
              Routing strategy
              <select value={settings.routingStrategy} onChange={(event) => updateSetting('routingStrategy', event.target.value as RoutingStrategy)}>
                <option value="round-robin">Round robin</option>
                <option value="weighted-round-robin">Weighted round robin</option>
                <option value="least-connections">Least connections</option>
              </select>
            </label>
            <div className={stageStyles.actions} role="group" aria-label="Playback">
              <button type="button" className="button button-primary" onClick={() => setRunning((current) => !current)}>{running ? 'Pause' : 'Play'}</button>
              <button type="button" className="button button-secondary" onClick={() => setSimulation((current) => stepSimulation(current, SIMULATION_STEP_MS))} disabled={running}>Step 100 ms</button>
              <button type="button" className="button button-quiet" onClick={resetSimulation}>Reset</button>
            </div>
          </div>
          <details className={styles.advanced}>
            <summary>Advanced settings</summary>
            <div className={`simulation-controls ${styles.settings}`} role="group" aria-label="Simulation configuration">
              <label className={stageStyles.field}>Arrival rate <output>{settings.arrivalRatePerSecond} req/s</output><input type="range" min="1" max="40" value={settings.arrivalRatePerSecond} onChange={(event) => updateSetting('arrivalRatePerSecond', Number(event.target.value))} /></label>
              <label className={stageStyles.field}>Service time <output>{settings.serviceTimeMs} ms</output><input type="range" min="100" max="1000" step="50" value={settings.serviceTimeMs} onChange={(event) => updateSetting('serviceTimeMs', Number(event.target.value))} /></label>
              <label className={stageStyles.field}>Servers <output>{settings.serverCount}</output><input type="range" min="1" max="4" value={settings.serverCount} onChange={(event) => updateSetting('serverCount', Number(event.target.value))} /></label>
              <label className={stageStyles.field}>Active slots/server <output>{settings.maxConcurrency}</output><input type="range" min="1" max="5" value={settings.maxConcurrency} onChange={(event) => updateSetting('maxConcurrency', Number(event.target.value))} /></label>
              <label className={stageStyles.field}>Queue slots/server <output>{settings.queueCapacity}</output><input type="range" min="0" max="12" value={settings.queueCapacity} onChange={(event) => updateSetting('queueCapacity', Number(event.target.value))} /></label>
              <label className={stageStyles.field}>Simulated failure<select value={settings.failureServerId} onChange={(event) => updateSetting('failureServerId', event.target.value)}><option value="">No failure</option>{config.servers.map(({ id }, index) => <option key={id} value={id}>Service {String(index + 1).padStart(2, '0')} at 1s</option>)}</select></label>
            </div>
            <details className={styles.weights}>
              <summary>Relative weights</summary>
              <div className={`server-weight-controls ${styles.settings}`}>
                {config.servers.map(({ id }, index) => (
                  <label className={stageStyles.field} key={id}>{id.replace('service-', 'Service ')}<input type="number" min="1" max="5" value={settings.weights[index] ?? 1} onChange={(event) => setSettings((current) => ({ ...current, weights: current.weights.map((weight, weightIndex) => weightIndex === index ? Number(event.target.value) : weight) }))} /></label>
                ))}
              </div>
            </details>
          </details>
        </>}
        inspector={<>
          <p>One step advances the model by 100 ms.</p>
          <SimulationMetrics label="Simulation metrics" values={[
            ['Simulated time', `${(timeMs / 1000).toFixed(1)}s`],
            ['Throughput', `${metrics.throughputPerSecond.toFixed(1)} req/s`],
            ['Average latency', `${metrics.averageLatencyMs.toFixed(0)} ms`],
            ['Average utilization', percent(metrics.averageUtilization)],
            ['Completed', metrics.completed],
            ['Dropped', metrics.dropped],
          ]} />
        </>}
      >
        <SimulationFlow label="Live load balancer topology" nodes={[
          { title: 'Client traffic', detail: `${metrics.generated} generated`, className: 'topology-node-client' },
          { title: strategyName, detail: 'router', active: true },
          { title: `${metrics.inFlight} active`, detail: `${metrics.queued} queued` },
        ]} />
        <ul className={styles.servers} aria-label="Backend services">
          {servers.map((server) => {
            const utilization = percent(metrics.utilizationByServer[server.config.id] ?? 0)
            return (
              <li key={server.config.id} className={styles.server} data-failed={server.status === 'failed' || undefined}>
                <div><strong>{server.config.id.replace('service-', 'Service ')}</strong><small className={styles.health}>{server.status}</small></div>
                <small>{server.active.length} active · {server.queue.length} queued</small>
                <div aria-hidden="true" className={styles.utilization}><span style={{ width: utilization }} /></div>
                <small>{utilization} utilized</small>
              </li>
            )
          })}
        </ul>
      </SimulationStage>

      <details className={styles.challenge}>
        <summary>{loadBalancingChallenge.title}{challengeComplete ? ' · Complete' : ''}</summary>
        <p>{loadBalancingChallenge.prompt}</p>
        <ul>{loadBalancingChallenge.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
        <p>{loadBalancingChallenge.successSignal}</p>
        <button type="button" className="button button-secondary" onClick={markChallengeComplete}>{challengeComplete ? 'Challenge marked complete' : 'Mark challenge complete'}</button>
      </details>
    </VisualizerWorkspace>
  )
}
