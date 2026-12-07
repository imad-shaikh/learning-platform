'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { loadBalancingModule } from '@/lib/modules'
import { createSimulation, stepSimulation, type SimulationConfig, type SimulationState } from '@/lib/load-balancing/simulation'

const DEMO_STEP_MS = 100

const initialSettings = {
  arrivalRatePerSecond: 12,
  serverCount: 3,
}

const toConfig = (arrivalRatePerSecond: number, serverCount: number): SimulationConfig => ({
  arrivalRatePerSecond,
  routingStrategy: 'round-robin',
  servers: Array.from({ length: serverCount }, (_, index) => ({
    id: `service-${index + 1}`,
    weight: 1,
    serviceTimeMs: 300,
    maxConcurrency: 1,
    queueCapacity: 3,
  })),
})

const percent = (value: number) => `${Math.round(value * 100)}%`

export function LoadBalancingHeroDemo() {
  const [arrivalRatePerSecond, setArrivalRatePerSecond] = useState(initialSettings.arrivalRatePerSecond)
  const [serverCount, setServerCount] = useState(initialSettings.serverCount)
  const config = useMemo(() => toConfig(arrivalRatePerSecond, serverCount), [arrivalRatePerSecond, serverCount])
  const [simulation, setSimulation] = useState<SimulationState>(() => createSimulation(config))
  const [running, setRunning] = useState(true)

  useEffect(() => {
    setSimulation(createSimulation(config))
    setRunning(true)
  }, [config])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSimulation((current) => stepSimulation(current, DEMO_STEP_MS))
    }, 450)
    return () => window.clearInterval(timer)
  }, [running])

  const reset = () => {
    setSimulation(createSimulation(config))
    setRunning(false)
  }

  return (
    <section className="hero-demo" aria-labelledby="hero-demo-title">
      <div className="hero-demo-heading">
        <div><span className="hero-demo-title" id="hero-demo-title">Watch requests move</span><span className="hero-demo-subtitle">A small load balancing experiment</span></div>
        <span className="hero-demo-time" aria-live="polite">{(simulation.timeMs / 1000).toFixed(1)}s simulated</span>
      </div>

      <div className="hero-demo-flow" aria-label="Clients send requests through a load balancer to backend services">
        <div className="hero-demo-node"><strong>Clients</strong><small>{simulation.metrics.generated} sent</small></div>
        <div className="hero-demo-connection" aria-hidden="true"><span className="hero-demo-packets">{simulation.servers.flatMap((server) => server.active).slice(0, 4).map((request, index) => <span className="hero-demo-packet" key={request.id} style={{ animationDelay: `${index * 180}ms` }} />)}</span></div>
        <div className="hero-demo-node hero-demo-balancer"><strong>Load balancer</strong><small>round robin</small></div>
      </div>

      <div className="hero-demo-servers" aria-label="Backend server utilization">
        {simulation.servers.map((server) => {
          const utilization = simulation.metrics.utilizationByServer[server.config.id] ?? 0
          const requests = server.active.length + server.queue.length
          return <div className="hero-demo-server" key={server.config.id}>
            <span className="hero-demo-server-label"><strong>{server.config.id.replace('service-', 'Service ')}</strong><small>{server.status}</small></span>
            <span className="hero-demo-track" aria-hidden="true"><span className="hero-demo-utilization" style={{ width: percent(utilization) }} />{Array.from({ length: Math.min(3, requests) }, (_, index) => <span className="hero-demo-packet hero-demo-packet-server" key={`${server.config.id}-${index}`} style={{ animationDelay: `${index * 180}ms` }} />)}</span>
            <span className="hero-demo-utilization-label">{percent(utilization)}</span>
          </div>
        })}
      </div>

      <div className="hero-demo-controls" aria-label="Mini simulation controls">
        <label>Traffic <output>{arrivalRatePerSecond} req/s</output><input aria-label="Incoming traffic" type="range" min="4" max="32" step="4" value={arrivalRatePerSecond} onChange={(event) => setArrivalRatePerSecond(Number(event.target.value))} /></label>
        <label>Servers <select aria-label="Server count" value={serverCount} onChange={(event) => setServerCount(Number(event.target.value))}><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></label>
      </div>

      <div className="hero-demo-actions"><button type="button" className="button button-primary" onClick={() => setRunning((current) => !current)}>{running ? 'Pause' : 'Play'}</button><button type="button" className="button button-secondary" onClick={reset}>Reset</button><Link href={loadBalancingModule.simulationHref} className="text-link">Full simulation <span aria-hidden="true">↗</span></Link></div>
      <p className="hero-demo-status" aria-live="polite">{simulation.metrics.completed} completed · {simulation.metrics.inFlight} in flight · {simulation.metrics.dropped} dropped</p>
    </section>
  )
}
