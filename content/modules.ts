import { loadBalancingQuestions } from '@/content/questions/load-balancing'
import { cachingQuestions } from '@/content/questions/caching'
import { binarySearchTreeQuestions } from '@/content/questions/binary-search-trees'
import type { ReviewQuestion } from '@/content/questions/types'
import type { ArticleId } from '@/content/manifest'
import type { TopicSlug } from '@/content/topics'

export interface LearningModule {
  id: string
  title: string
  description: string
  articleId: ArticleId
  topicSlugs: TopicSlug[]
  simulationHref?: string
  practiceHref: string
  simulationLabel?: string
  practiceLabel: string
  companionLesson?: { articleId: ArticleId; title: string; label: string; simulationHref: string; practiceHref: string }
  questions: ReviewQuestion[]
}

export type LearningModuleLink = Omit<LearningModule, 'questions'>
export type LearningModuleSummary = LearningModuleLink & { questionIds: string[] } & { lessonPractice?: Record<string, LessonPractice> }

export type VisualizerData = {
  module: LearningModuleSummary
  navigatorModules: LearningModuleLink[]
  questionsByLesson: Record<ArticleId, ReviewQuestion[]>
}

/** Where one lesson's answers are stored and counted. `scored` lessons have their own approved assessment. */
export type LessonPractice = { assessmentId: string; questionIds: string[]; scored: boolean }

export function summarizeModule({ questions, ...module }: LearningModule): LearningModuleSummary {
  return { ...module, questionIds: questions.map(({ id }) => id) }
}

export function visualizerData(module: LearningModule, navigatorModules: LearningModuleLink[]): VisualizerData {
  const lessonIds = [module.articleId, module.companionLesson?.articleId].filter((id): id is string => Boolean(id))
  return {
    module: summarizeModule(module),
    navigatorModules,
    questionsByLesson: Object.fromEntries(lessonIds.map((id) => [id, questionsForLesson(module, id)])),
  }
}

export const learningModules: LearningModule[] = [
  {
    id: 'load-balancing',
    title: 'Load balancing',
    description: 'See how routing, capacity, queues, and failure recovery shape a distributed service.',
    articleId: '020',
    topicSlugs: ['systems', 'networking'],
    simulationHref: '/playground/load-balancing',
    practiceHref: '/practice/load-balancing',
    simulationLabel: 'Open the simulation',
    practiceLabel: 'Review the questions',
    questions: loadBalancingQuestions,
  },
  {
    id: 'caching',
    title: 'Caching',
    description: 'See how cache hits, misses, capacity, and least-recently-used eviction change a read path.',
    articleId: '019',
    topicSlugs: ['systems'],
    simulationHref: '/playground/caching',
    practiceHref: '/practice/caching',
    simulationLabel: 'Open the cache simulator',
    practiceLabel: 'Review the questions',
    questions: cachingQuestions,
  },
  {
    id: 'binary-search-trees',
    title: 'Binary search trees',
    description: 'Explore ordering, operations, traversals, and the cost of balanced versus skewed trees.',
    articleId: 'binary-search-trees',
    topicSlugs: ['data-structures-algorithms'],
    simulationHref: '/playground/binary-search-trees',
    practiceHref: '/practice/binary-search-trees',
    simulationLabel: 'Open the tree visualizer',
    practiceLabel: 'Review the questions',
    companionLesson: { articleId: 'avl-trees', title: 'AVL Trees', label: 'AVL lesson', simulationHref: '/playground/binary-search-trees/?tree=avl', practiceHref: '/practice/binary-search-trees/?lesson=avl-trees' },
    questions: binarySearchTreeQuestions,
  },
]

export function questionsForLesson(module: LearningModule, articleId: ArticleId) {
  return module.questions.filter((question) => (question.lessonId ?? module.articleId) === articleId)
}

export function getModuleByArticleId(articleId: string) {
  return learningModules.find((module) => module.articleId === articleId || module.companionLesson?.articleId === articleId)
}

export function getModuleById(moduleId: string) {
  return learningModules.find((module) => module.id === moduleId)
}

export function getModulesForTopic(topicSlug: TopicSlug) {
  return learningModules.filter((module) => module.topicSlugs.includes(topicSlug))
}

export const loadBalancingModule = getModuleById('load-balancing')!
export const cachingModule = getModuleById('caching')!
export const binarySearchTreeModule = getModuleById('binary-search-trees')!
