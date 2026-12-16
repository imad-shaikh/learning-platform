import Link from 'next/link'
import { LessonFormula } from '@/components/lesson-formulas'
import styles from '@/components/lesson-formulas.module.css'
import { lessonFormulas } from '@/content/formulas'
import { learnTopicFormulaHref } from '@/lib/topics'

const cachingFormulas = lessonFormulas.filter(({ lessonId }) => lessonId === '019')

export function CachingFormulas({ review = false, canonical = true }: { review?: boolean; canonical?: boolean }) {
  return (
    <>
      <div className={review ? styles.reviewFormulas : styles.formulas}>
        {cachingFormulas.map((formula) => <LessonFormula key={formula.id} formula={formula} canonical={canonical && !review} />)}
      </div>
      {review && <div className={styles.reviewLink}>
        <Link className={styles.textLink} href={`${learnTopicFormulaHref('systems')}?lesson=019&from=review`}>View all System Design formulas →</Link>
      </div>}
    </>
  )
}
