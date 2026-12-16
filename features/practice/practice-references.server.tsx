import type { ComponentProps } from 'react'
import { MdxContent } from '@/features/learn/mdx-content'
import type { PracticeReferences } from '@/features/practice/practice-reference'
import type { LearningModule } from '@/content/modules'
import { publicCatalog } from '@/content/catalog'
import { resolveQuestionReference } from '@/features/practice/question-references'

/** Supply only rendered excerpts and navigation metadata to the client. */
export function practiceReferences(
  module: LearningModule,
  examplesByArticle: Record<string, ComponentProps<typeof MdxContent>['examples']>,
): PracticeReferences {
  const questions: PracticeReferences['questions'] = {}
  const sections: PracticeReferences['sections'] = {}

  for (const question of module.questions) {
    const reference = resolveQuestionReference(module, question, publicCatalog.lesson)
    if (!reference) continue

    const section = `${reference.articleId}:${reference.sectionId}`
    questions[question.id] = { section, note: reference.note }
    sections[section] ??= {
      title: reference.sectionTitle,
      href: reference.href,
      excerpt: <MdxContent source={reference.source} referenceArticleId={reference.articleId} anchorPrefix={`quiz-reference-${section}-`}
        examples={examplesByArticle[reference.articleId]} />,
    }
  }

  return { questions, sections }
}
