import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PracticeModulePage } from '@/features/practice/practice-module-page'
import { practiceReferences } from '@/features/practice/practice-references.server'
import { CachingFormulas } from '@/features/simulations/caching/lesson/caching-formulas'
import { publicCatalog } from '@/content/catalog'
import { summarizeModule } from '@/content/modules'
import { cachingLruPreviewEnabled, cachingPracticeEnabled, getCachingPracticeBank } from '@/features/practice/caching-practice-enabled'
import { sitePath } from '@/shared/site/site'
import { withLessonPractice } from '@/features/practice/tree-practice-enabled'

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
    ...(cachingLruPreviewEnabled && moduleId === 'caching' && { robots: { index: false, follow: false } }),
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
      'avl-trees': {
        AvlRotationExample: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-example')).AvlRotationExample,
        AvlDeletionTrace: (await import('@/features/simulations/binary-search-trees/lesson/avl-deletion-trace')).AvlDeletionTrace,
        AvlRightRotationDiagram: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-diagrams')).AvlRightRotationDiagram,
        AvlDoubleRotationDiagram: (await import('@/features/simulations/binary-search-trees/lesson/avl-rotation-diagrams')).AvlDoubleRotationDiagram,
      },
    } : {}),
  }
  if (cachingPracticeEnabled && moduleId === 'caching') {
    const [{ bank, featuredQuestion }, { cachingBlueprint }, { PracticePilot }] = await Promise.all([
      getCachingPracticeBank(),
      import('@/content/questions/caching-blueprint'),
      import('@/features/practice/practice-pilot'),
    ])
    return <PracticePilot module={summarizeModule(module)} navigatorModules={publicCatalog.navigators}
      bank={bank} blueprint={cachingBlueprint} featuredQuestion={featuredQuestion}
      references={practiceReferences(module, examples, bank, true)} />
  }

  // BST and AVL are approved one at a time: each published lesson shows its own assessment or its review questions.
  const summary = withLessonPractice(summarizeModule(module))
  if (summary.lessonPractice) {
    const { bstPracticeQuestions, bstBlueprint, avlPracticeQuestions, avlBlueprint } =
      await import('@/features/practice/tree-practice-enabled')
    const { TreePracticeRouter } = await import('@/features/practice/tree-practice-router')
    const assessments = Object.entries(summary.lessonPractice).map(([lessonId, { questionIds, scored }]) => {
      const isAvlLesson = lessonId === 'avl-trees'
      const lesson = { assessmentId: lessonId, lessonTitle: isAvlLesson ? 'AVL trees' : 'Binary search trees' }
      if (!scored) {
        const review = module.questions.filter(({ id }) => questionIds.includes(id))
        return { ...lesson, review, references: practiceReferences(module, examples, review) }
      }
      const bank = isAvlLesson ? avlPracticeQuestions : bstPracticeQuestions
      return { ...lesson, bank, blueprint: isAvlLesson ? avlBlueprint : bstBlueprint,
        references: practiceReferences(module, examples, bank, true) }
    })
    return <TreePracticeRouter module={summary} navigatorModules={publicCatalog.navigators} assessments={assessments} />
  }
  const references = practiceReferences(module, examples)
  return <PracticeModulePage module={module} references={references} />
}
