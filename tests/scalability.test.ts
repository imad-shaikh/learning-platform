import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { discoverArticleSources } from '@/content/manifest'
import { gradeAnswer } from '@/content/questions/types'
import { getModuleByArticleId } from '@/content/modules'
import { allQuestionsAttempted, emptyProgress, moduleIsComplete, recordQuestionResult } from '@/features/assessment/progress'

describe('additive content workflow', () => {
  it('discovers a new article fixture and reuses module question/progress primitives', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'stackwise-articles-'))

    try {
      fs.writeFileSync(path.join(directory, 'binary-search-trees.mdx'), `---
id: "binary-search-trees"
title: "Binary search trees"
description: "A fixture for validating additive content discovery."
pubDate: "December 1 2026"
tags: ["Data Structures"]
sources: ["https://example.com/reference"]
assetProvenance:
  source: "hand-authored"
  license: "CC0"
---

Fixture content.
`)

      const [article] = discoverArticleSources(directory)
      expect(article).toMatchObject({ id: 'binary-search-trees', slug: 'binary-search-trees', filename: 'binary-search-trees.mdx' })
      expect(article.data.sources).toEqual(['https://example.com/reference'])

      const module = getModuleByArticleId('020')!
      const question = module.questions[0]
      const graded = gradeAnswer(question, question.correctOptionId)
      const progress = recordQuestionResult(emptyProgress(), question.id, graded.correct)

      expect(graded.correct).toBe(true)
      expect(allQuestionsAttempted(progress, [question])).toBe(true)
      expect(moduleIsComplete({ ...progress, challengeComplete: true }, 1)).toBe(true)
    } finally {
      fs.rmSync(directory, { recursive: true, force: true })
    }
  })
})
