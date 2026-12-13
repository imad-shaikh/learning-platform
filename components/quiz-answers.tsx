import type { ReviewQuestion } from '@/content/questions/types'
import styles from './assessment.module.css'

export function QuizAnswers({ question, selectedOption, submitted, result, selectAnswer, labelledBy }: {
  question: ReviewQuestion
  selectedOption: string | null
  submitted: boolean
  result: { correct: boolean; explanation: string } | null
  selectAnswer: (option: string) => void
  labelledBy: string
}) {
  return (
    <>
      <div className={styles.answers} role="group" aria-labelledby={labelledBy}>
        {question.options.map((option) => {
          const selected = selectedOption === option.id
          const correct = submitted && option.id === question.correctOptionId
          const outcome = correct ? 'correct' : submitted && selected ? 'incorrect' : undefined
          return (
            <button key={option.id} type="button" className={styles.option} aria-pressed={selected}
              disabled={submitted} data-outcome={outcome} onClick={() => selectAnswer(option.id)}>
              <span className="sr-only">{option.id.toUpperCase()} </span>
              <span className={styles.marker} aria-hidden="true">
                {outcome && <svg viewBox="0 0 16 16"><path d={correct ? 'm3 8 3 3 7-7' : 'm4 4 8 8m0-8-8 8'} /></svg>}
              </span>
              <span>{option.label}</span>
              {outcome && <span className="sr-only">{correct ? 'Correct answer' : 'Your answer was incorrect'}</span>}
            </button>
          )
        })}
      </div>
      <div role="status" className={result ? styles.feedback : undefined}
        data-outcome={result ? (result.correct ? 'correct' : 'incorrect') : undefined}>
        {result && <>
          <strong>{result.correct ? 'Correct.' : 'Not quite.'}</strong>
          <span>{result.explanation}</span>
        </>}
      </div>
    </>
  )
}
