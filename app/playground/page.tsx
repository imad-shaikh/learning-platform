import { SiteHeader } from '@/components/site-header'

const nodes = [
  { label: 'Client', detail: 'requests', kind: 'client' },
  { label: 'Load balancer', detail: 'routes', kind: 'router' },
  { label: 'Service 01', detail: 'healthy', kind: 'server' },
  { label: 'Service 02', detail: 'healthy', kind: 'server' },
  { label: 'Service 03', detail: 'standby', kind: 'server' },
]

export default function PlaygroundPage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Playground" />
      <main className="app-page">
        <div className="app-shell">
          <aside className="app-sidebar">
            <p className="eyebrow">Playground</p><h1>Experiment with the system.</h1>
            <p>Small interactive models will make the tradeoffs visible. This first screen is a visual prototype.</p>
            <div className="sidebar-list" aria-label="Experiment collections"><span className="sidebar-item selected">Load balancing <small>preview</small></span><span className="sidebar-item">Caching <small>soon</small></span><span className="sidebar-item">Queues <small>soon</small></span></div>
          </aside>
          <section className="app-main" aria-labelledby="simulation-title">
            <div className="app-toolbar"><div><span className="status-dot" aria-hidden="true" /><span>Prototype mode</span></div><span className="muted-label">No data is sent anywhere</span></div>
            <div className="app-heading"><p className="eyebrow">Simulation canvas</p><h2 id="simulation-title">A request finds a healthy path.</h2><p>Change the traffic pattern later. For now, see the structure that the module will explain.</p></div>
            <div className="topology" aria-label="Load balancer topology preview">{nodes.map((node, index) => <div key={node.label} className="topology-group"><div className={`topology-node topology-${node.kind}`}><strong>{node.label}</strong><span>{node.detail}</span></div>{index < nodes.length - 1 ? <span className="topology-arrow" aria-hidden="true">→</span> : null}</div>)}</div>
            <div className="app-control-row"><button type="button" className="button button-primary" disabled>Run simulation</button><button type="button" className="button button-secondary" disabled>Reset canvas</button><span className="muted-label">Controls arrive with the load-balancing module.</span></div>
          </section>
        </div>
      </main>
    </div>
  )
}
