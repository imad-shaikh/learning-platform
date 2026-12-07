import { SiteHeader } from '@/components/site-header'
import { LoadBalancingPractice } from '@/components/load-balancing-practice'

export default function PracticePage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" />
      <main className="app-page">
        <div className="app-shell practice-shell">
          <aside className="app-sidebar practice-sidebar">
            <p className="eyebrow">Practice</p><h1>Retrieve what you learned.</h1>
            <p>A calm review queue for turning recognition into recall. Progress stays in this browser.</p>
            <div className="sidebar-list" aria-label="Practice collections"><span className="sidebar-item sidebar-item-active">Load balancing <small>module</small></span><span className="sidebar-item">Saved <small>local</small></span></div>
          </aside>
          <LoadBalancingPractice />
        </div>
      </main>
    </div>
  )
}
