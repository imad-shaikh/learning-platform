import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'

export default function PracticePage() {
  return (
    <div className="page-shell">
      <SiteHeader active="Practice" />
      <main className="app-page">
        <div className="app-shell practice-shell">
          <aside className="app-sidebar">
            <p className="eyebrow">Practice</p><h1>Retrieve what you learned.</h1>
            <p>A calm review queue for turning recognition into recall. The first question bank is next.</p>
            <div className="practice-progress" aria-label="Prototype progress"><div className="progress-label"><span>Today</span><strong>0 / 5</strong></div><div className="progress-track"><span style={{ width: '0%' }} /></div></div>
            <div className="sidebar-list" aria-label="Practice collections"><span className="sidebar-item selected">Today <small>5 prompts</small></span><span className="sidebar-item">Load balancing <small>module</small></span><span className="sidebar-item">Saved <small>empty</small></span></div>
          </aside>
          <section className="practice-main" aria-labelledby="practice-title">
            <div className="practice-topline"><span className="eyebrow">Question 01</span><span className="muted-label">Foundations / Systems</span></div>
            <h2 id="practice-title">What problem does a load balancer solve?</h2>
            <p className="practice-prompt">Choose the explanation that best captures the system responsibility.</p>
            <div className="answer-list"><button type="button" className="answer-option" disabled><span>A</span>It stores every request for later replay.</button><button type="button" className="answer-option" disabled><span>B</span>It distributes requests across available service instances.</button><button type="button" className="answer-option" disabled><span>C</span>It replaces the need for health checks.</button></div>
            <div className="practice-actions"><button type="button" className="button button-primary" disabled>Check answer</button><Link href="/learn/020" className="button button-secondary">Read the lesson first</Link></div>
            <p className="muted-note">Practice will remain local-first until progress requirements are finalized.</p>
          </section>
        </div>
      </main>
    </div>
  )
}
