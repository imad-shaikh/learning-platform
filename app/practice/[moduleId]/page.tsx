import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PracticeModulePage } from '@/features/practice/practice-module-page'
import { practiceReferences } from '@/features/practice/practice-references.server'
import { CachingFormulas } from '@/features/simulations/caching/lesson/caching-formulas'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'

export function generateStaticParams() {
  return publicCatalog.navigators.map((module) => ({ moduleId: module.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ moduleId: string }> }): Promise<Metadata> {
  const { moduleId } = await params
  const module = publicCatalog.module(moduleId)
  if (!module?.questions.length) return {}

  return {
    title: `${module.title} review`,
    description: module.description,
    alternates: { canonical: sitePath(`/practice/${module.id}/`) },
  }
}

export default async function PracticeModuleRoute({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params
  const module = publicCatalog.module(moduleId)
  if (!module?.questions.length) notFound()

  const references = practiceReferences(module, {
    '019': { CachingFormulas: () => <CachingFormulas canonical={false} /> },
  })
  return <PracticeModulePage module={module} references={references} />
}
