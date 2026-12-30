import { lessonFormulas } from '@/content/formulas'
import { articleSources } from '@/content/manifest'
import { approvedLessons, matchesApproval, type LessonApproval } from '@/content/publication'
import { getArticles, getCurriculum, getTopicArticles, type ArticleCard } from '@/content/lessons'
import { learningModules, summarizeModule } from '@/content/modules'
import type { TopicSlug } from '@/content/topics'

export function approvedArticleIds(
  sources: readonly { id: string; revision: string }[],
  approvals: Readonly<Record<string, LessonApproval>>,
) {
  return new Set(sources.filter(({ id, revision }) => {
    const approval = Object.hasOwn(approvals, id) ? approvals[id] : undefined
    return matchesApproval(approval, revision)
  }).map(({ id }) => id))
}

export function approvedFormulaLessons(approvedIds: ReadonlySet<string>, topicLessons: readonly { id: string }[]) {
  const topicLessonIds = new Set(topicLessons.map(({ id }) => id))
  return lessonFormulas.filter(({ lessonId }) => approvedIds.has(lessonId) && topicLessonIds.has(lessonId))
}

const exactlyApprovedIds = approvedArticleIds(articleSources, approvedLessons)

// Candidate lessons under active review. STKWISE_REVIEW_CANDIDATES exposes ONLY the approved set plus these,
// so a local review preview shows the Caching and BST/AVL candidates without surfacing every draft.
// Production Pages builds leave both switches off, so only exactlyApprovedIds ship.
const reviewCandidateIds = ['019', 'binary-search-trees', 'avl-trees']
const namedReviewIds = process.env.STKWISE_REVIEW_CANDIDATES === '1'
  ? new Set([...exactlyApprovedIds, ...reviewCandidateIds])
  : exactlyApprovedIds

// Build-only switches. Pages builds with both off. STKWISE_INCLUDE_DRAFTS is the all-drafts regression export.
const approvedIds = process.env.STKWISE_INCLUDE_DRAFTS === '1'
  ? new Set(articleSources.map(({ id }) => id))
  : namedReviewIds

const lessons = getArticles().filter(({ id }) => approvedIds.has(id))
const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))
const curriculum = getCurriculum(lessons).filter(({ lessonIds }) => lessonIds.length > 0)
const publicModules = learningModules.filter(({ articleId }) => approvedIds.has(articleId)).map((module) => ({
  ...module,
  companionLesson: module.companionLesson && approvedIds.has(module.companionLesson.articleId) ? module.companionLesson : undefined,
  questions: module.questions.filter(({ lessonId }) => approvedIds.has(lessonId ?? module.articleId)),
}))
const moduleById = new Map(publicModules.map((module) => [module.id, module]))
const moduleByLesson = new Map(publicModules.flatMap((module) => [
  [module.articleId, module] as const,
  ...(module.companionLesson ? [[module.companionLesson.articleId, module] as const] : []),
]))

function topicFormulas(slug: TopicSlug) {
  return approvedFormulaLessons(namedReviewIds, getTopicArticles(slug, lessons))
}

export const publicCatalog = {
  lessonIds: [...approvedIds],
  lesson: (id: string) => lessonById.get(id),
  cards: lessons.map(({ id, title, description, tags, topics }): ArticleCard => ({ id, title, description, tags, topics })),
  curriculum,
  topicSlugs: curriculum.map(({ slug }) => slug),
  topicLessons: (slug: TopicSlug) => getTopicArticles(slug, lessons),
  topicFormulas,
  formulaTopicSlugs: curriculum.map(({ slug }) => slug).filter((slug) => topicFormulas(slug).length > 0),
  modules: publicModules,
  module: (id: string) => moduleById.get(id),
  moduleForLesson: (id: string) => moduleByLesson.get(id),
  navigators: publicModules.filter(({ questions }) => questions.length > 0).map(summarizeModule),
  visualizers: publicModules.filter(({ simulationHref }) => simulationHref).map(({ questions, ...module }) => module),
}
