import type { ReviewQuestion } from '@/content/questions/types'
import { getArticle, getArticleSection, type Article } from '@/content/lessons'
import type { LearningModule } from '@/content/modules'

export interface QuestionReference {
  articleId: string
  articleTitle: string
  sectionId: string
  sectionTitle: string
  href: string
  /** Trusted repository-authored Markdown. Render on the server, not as injected HTML. */
  source: string
  note?: string
}

/** Server-side resolver: the article manifest reads the local filesystem at build time. */
export function resolveQuestionReference(module: LearningModule, question: Pick<ReviewQuestion, 'id' | 'lessonId' | 'reference'>, findArticle: (id: string) => Article | undefined = getArticle): QuestionReference | undefined {
  if (!question.reference) return undefined
  const articleId = question.lessonId ?? module.articleId
  if (articleId !== module.articleId && articleId !== module.companionLesson?.articleId) return undefined
  const article = findArticle(articleId)
  if (!article) return undefined
  const section = getArticleSection(article.source, question.reference.sectionId)
  if (!section?.source) return undefined

  return {
    articleId,
    articleTitle: article.title,
    sectionId: section.id,
    sectionTitle: section.title,
    href: `/learn/${articleId}/#${section.id}`,
    source: section.source,
    note: question.reference.note,
  }
}
