import Link from 'next/link'
import type { LearningModule } from '@/lib/modules'

type ModuleSurface = 'Learn' | 'Experiment' | 'Practice'

type ModuleContextNavProps = {
  module: LearningModule
  current: ModuleSurface
}

const surfaceLinks = (module: LearningModule) => [
  { label: 'Learn' as const, href: `/learn/${module.articleId}`, available: true },
  { label: 'Experiment' as const, href: module.simulationHref, available: Boolean(module.simulationHref) },
  { label: 'Practice' as const, href: module.practiceHref, available: Boolean(module.practiceHref) },
]

export function ModuleContextNav({ module, current }: ModuleContextNavProps) {
  return (
    <nav className="module-context-nav" aria-label={`${module.title} module navigation`}>
      <span className="module-context-label">This module</span>
      <div className="module-context-links">
        {surfaceLinks(module).filter((link) => link.available && link.href).map((link) => (
          <Link
            key={link.label}
            href={link.href!}
            className={link.label === current ? 'module-context-link module-context-link-active' : 'module-context-link'}
            aria-current={link.label === current ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
