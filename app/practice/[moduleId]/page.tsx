import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PracticeModulePage } from '@/features/practice/practice-module-page'
import { practiceReferences } from '@/features/practice/practice-references.server'
import { CachingFormulas } from '@/features/simulations/caching/lesson/caching-formulas'
import { publicCatalog } from '@/content/catalog'
import { summarizeModule } from '@/content/modules'
import { cachingPracticeEnabled } from '@/features/practice/caching-practice-enabled'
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

  const bstTrace = moduleId === 'binary-search-trees'
    ? await import('@/features/simulations/binary-search-trees/lesson/bst-lesson-trace')
    : null
  const examples = {
    '019': { CachingFormulas: () => <CachingFormulas canonical={false} /> },
    ...(bstTrace ? {
      'binary-search-trees': {
        BstOrderingTrace: bstTrace.BstOrderingTrace,
        BstSearchInsertTrace: bstTrace.BstSearchInsertTrace,
        BstDeletionTrace: bstTrace.BstDeletionTrace,
        BstTraversalTrace: bstTrace.BstTraversalTrace,
        BstShapeTrace: bstTrace.BstShapeTrace,
        BstNeighborDiagram: bstTrace.BstNeighborDiagram,
      },
    } : {}),
  }
  if (cachingPracticeEnabled && moduleId === 'caching') {
    const [{ cachingPracticeQuestions }, { cachingBlueprint }, { PracticePilot }] = await Promise.all([
      import('@/content/questions/caching-pilot'),
      import('@/content/questions/caching-blueprint'),
      import('@/features/practice/practice-pilot'),
    ])
    return <PracticePilot module={summarizeModule(module)} navigatorModules={publicCatalog.navigators}
      bank={cachingPracticeQuestions} blueprint={cachingBlueprint}
      references={practiceReferences(module, examples, cachingPracticeQuestions, true)} />
  }

  // BST/AVL run as two lesson-specific assessments on one module route. The client switcher reads ?lesson and
  // shows the AVL bank when the AVL lesson is selected, so BST can be completed without AVL questions.
  if (moduleId === 'binary-search-trees') {
    const { bstPracticeEnabled, avlPracticeEnabled, bstPracticeQuestions, bstBlueprint, avlPracticeQuestions, avlBlueprint } =
      await import('@/features/practice/tree-practice-enabled')
    if (bstPracticeEnabled || avlPracticeEnabled) {
      const { TreePracticeRouter } = await import('@/features/practice/tree-practice-router')
      const summary = summarizeModule(module)
      const assessments = [
        bstPracticeEnabled && { assessmentId: 'binary-search-trees', lessonTitle: 'Binary search trees',
          bank: bstPracticeQuestions, blueprint: bstBlueprint,
          references: practiceReferences(module, examples, bstPracticeQuestions, true) },
        avlPracticeEnabled && { assessmentId: 'avl-trees', lessonTitle: 'AVL trees',
          bank: avlPracticeQuestions, blueprint: avlBlueprint,
          references: practiceReferences(module, examples, avlPracticeQuestions, true) },
      ].filter((value): value is Exclude<typeof value, false> => Boolean(value))
      return <TreePracticeRouter module={summary} navigatorModules={publicCatalog.navigators} assessments={assessments} />
    }
  }
  const references = practiceReferences(module, examples)
  return <PracticeModulePage module={module} references={references} />
}
