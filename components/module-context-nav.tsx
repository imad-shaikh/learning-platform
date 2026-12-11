import Link from 'next/link'
import type { LearningModule } from '@/lib/modules'

type ModuleSurface = 'Learn' | 'Experiment' | 'Practice'

type ModuleContextNavProps = {
  module: LearningModule
  current: ModuleSurface
  lessonId?: string
}

export function ModuleContextNav({ module, current, lessonId = module.articleId }: ModuleContextNavProps) {
  const companion = module.companionLesson
  const onCompanion = current === 'Learn' && companion?.articleId === lessonId
  const links = [
    { label: onCompanion ? 'BST lesson' : 'Learn', href: `/learn/${module.articleId}`, active: current === 'Learn' && !onCompanion },
    { label: 'Experiment', href: onCompanion ? companion.simulationHref : module.simulationHref, active: current === 'Experiment' },
    { label: 'Practice', href: module.practiceHref, active: current === 'Practice' },
    ...(companion ? [{ label: companion.label, href: `/learn/${companion.articleId}`, active: onCompanion }] : []),
  ]
  return (
    <nav className="module-context-nav" aria-label={`${module.title} module navigation`}>
      <span className="module-context-label">This module</span>
      <div className="module-context-links">
        {links.map((link) => link.href && (
          <Link
            key={link.label}
            href={link.href}
            className={link.active ? 'module-context-link module-context-link-active' : 'module-context-link'}
            aria-current={link.active ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
