import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { LoadBalancingPractice } from '@/components/load-balancing-practice'

export default function LoadBalancingPracticePage() {
  return <div className="page-shell"><SiteHeader active="Practice" /><main className="app-page"><div className="app-shell practice-shell"><aside className="app-sidebar practice-sidebar"><h1>Load balancing review.</h1><p>Retrieve the ideas behind routing, capacity, and failure recovery.</p><Link href="/practice" className="text-link">All question banks ↗</Link></aside><LoadBalancingPractice /></div></main></div>
}
