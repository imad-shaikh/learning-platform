import type { Metadata } from 'next'
import { BinarySearchTreePlayground } from '@/components/binary-search-tree-playground'
import { binarySearchTreeModule, learningModules, summarizeModule, visualizerData } from '@/lib/modules'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Binary Search Tree Visualizer',
  description: 'Explore binary search tree ordering, operations, traversals, and shape with a deterministic visualizer.',
  alternates: { canonical: sitePath('/playground/binary-search-trees/') },
}

export default function BinarySearchTreePlaygroundPage() {
  return <BinarySearchTreePlayground {...visualizerData(binarySearchTreeModule, learningModules.map(summarizeModule))} />
}
