import { loadBalancingQuestions } from '@/content/questions/load-balancing'
import type { ArticleId } from '@/content/manifest'
import type { TopicSlug } from '@/lib/topics'

export interface LearningModule {
  id: string
  title: string
  description: string
  articleId: ArticleId
  topicSlugs: TopicSlug[]
  simulationHref: string
  practiceHref: string
  simulationLabel: string
  practiceLabel: string
  reviewCount: number
}

export const learningModules: LearningModule[] = [
  {
    id: 'load-balancing',
    title: 'Load balancing',
    description: 'See how routing, capacity, queues, and failure recovery shape a distributed service.',
    articleId: '020',
    topicSlugs: ['systems', 'networking'],
    simulationHref: '/playground',
    practiceHref: '/practice',
    simulationLabel: 'Open the simulation',
    practiceLabel: 'Review the questions',
    reviewCount: loadBalancingQuestions.length,
  },
]

export function getModuleByArticleId(articleId: string) {
  return learningModules.find((module) => module.articleId === articleId)
}

export function getModuleById(moduleId: string) {
  return learningModules.find((module) => module.id === moduleId)
}

export function getModulesForTopic(topicSlug: TopicSlug) {
  return learningModules.filter((module) => module.topicSlugs.includes(topicSlug))
}

export const loadBalancingModule = learningModules[0]
