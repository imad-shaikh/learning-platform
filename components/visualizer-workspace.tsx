import type { ReactNode } from 'react'
import { ModuleContentNavigator } from '@/components/module-content-navigator'
import { ModuleContextNav } from '@/components/module-context-nav'
import { SiteHeader } from '@/components/site-header'
import { learningModules, type LearningModule } from '@/lib/modules'

export function VisualizerWorkspace({ title, module, children }: {
  title: string
  module: LearningModule
  children: ReactNode
}) {
  return (
    <div className="page-shell visualizer-page-shell">
      <SiteHeader active="Playground" />
      <main className="app-page visualizer-page">
        <div className="app-shell app-shell-with-navigator visualizer-shell">
          <ModuleContentNavigator modules={learningModules} currentModuleId={module.id} kind="visualizer" />
          <section className="visualizer-workspace" aria-labelledby="visualizer-title">
            <header className="visualizer-heading">
              <h1 id="visualizer-title">{title}</h1>
              <ModuleContextNav module={module} current="Experiment" />
            </header>
            {children}
          </section>
        </div>
      </main>
    </div>
  )
}
