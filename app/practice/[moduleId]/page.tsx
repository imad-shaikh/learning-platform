import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PracticeModulePage } from '@/components/practice-module-page'
import { getModuleById, learningModules } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export function generateStaticParams() {
  return learningModules.map((module) => ({ moduleId: module.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ moduleId: string }> }): Promise<Metadata> {
  const { moduleId } = await params
  const module = getModuleById(moduleId)
  if (!module) return {}

  return {
    title: `${module.title} review`,
    description: module.description,
    alternates: { canonical: sitePath(`/practice/${module.id}/`) },
  }
}

export default async function PracticeModuleRoute({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params
  const module = getModuleById(moduleId)
  if (!module) notFound()

  return <PracticeModulePage module={module} introCopy={`Review ${module.title.toLowerCase()} concepts.`} supportingCopy="Choose the explanation that best captures the tradeoff." />
}
