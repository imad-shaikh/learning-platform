import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BinarySearchTreePlayground } from '@/features/simulations/binary-search-trees/playground/binary-search-tree-playground'
import { visualizerData } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'
import { sitePath } from '@/shared/site/site'
import { withLessonPractice } from '@/features/practice/tree-practice-enabled'

const module = publicCatalog.module('binary-search-trees')

export function generateMetadata(): Metadata {
  return module ? {
    title: 'Binary Search Tree Visualizer',
    description: 'Explore binary search tree ordering, operations, and traversals with a deterministic visualizer.',
    alternates: { canonical: sitePath('/playground/binary-search-trees/') },
  } : {}
}

export default function BinarySearchTreePlaygroundPage() {
  if (!module?.simulationHref) notFound()
  const data = visualizerData(module, publicCatalog.visualizers)
  return <BinarySearchTreePlayground {...data} module={withLessonPractice(data.module)} />
}
