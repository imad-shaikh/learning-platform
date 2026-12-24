import { QuizAnswers } from './quiz-answers'
import type { PracticeAnswer, PracticeQuestion } from '@/content/questions/types'
import styles from './assessment.module.css'
import fields from './practice-answer-fields.module.css'

export function describePracticeAnswer(question: PracticeQuestion, answer: PracticeAnswer) {
  if (question.kind === 'choice') return question.options.find(({ id }) => id === answer)?.label ?? ''
  if (!Array.isArray(answer)) return ''
  if (question.kind === 'order') return answer.join(' → ')
  return answer.map((value, index) => value + ' ' + question.fields[index]?.unit).join(', ')
}

export function expectedPracticeAnswer(question: PracticeQuestion): PracticeAnswer {
  if (question.kind === 'choice') return question.correctOptionId
  if (question.kind === 'order') return question.expected
  return question.fields.map(({ value }) => String(value))
}

export function PracticeAnswerFields({ question, answer, checked, onAnswer }: {
  question: PracticeQuestion
  answer?: PracticeAnswer
  checked?: boolean
  onAnswer: (answer: PracticeAnswer) => void
}) {
  const submitted = checked !== undefined
  const result = submitted ? { correct: checked, explanation: question.explanation } : null
  if (question.kind === 'choice') return <QuizAnswers question={question} selectedOption={typeof answer === 'string' ? answer : null}
    submitted={submitted} result={result} selectAnswer={onAnswer} labelledBy="practice-prompt" />

  const values = Array.isArray(answer) ? answer : []
  return <>
    <fieldset className={fields.fields} disabled={submitted}>
      <legend className="sr-only">{question.kind === 'numeric' ? 'Numerical answer' : 'Construct an answer'}</legend>
      {question.kind === 'numeric' ? question.fields.map(({ label, unit }, index) =>
        <label className={fields.number} key={label}>
          <span>{label} ({unit})</span>
          <input inputMode="decimal" autoComplete="off" maxLength={32} value={values[index] ?? ''} onChange={(event) => {
            const next = question.fields.map((_, slot) => values[slot] ?? '')
            next[index] = event.target.value
            onAnswer(next)
          }} />
        </label>,
      ) : <>
        <ol className={fields.positions}>
          {question.positions.map((position, index) => <li key={index}>
            <span>{position}</span>
            {values[index] ? <strong>{values[index]}</strong> : <span className={fields.empty}>
              <span aria-hidden="true">—</span><span className="sr-only">Unfilled</span>
            </span>}
          </li>)}
        </ol>
        <div className={fields.tokens}>
          {question.tokens.map((token) => <button key={token} type="button" className="button button-secondary"
            aria-pressed={values.includes(token)} aria-label={(values.includes(token) ? 'Remove ' : 'Place ') + token}
            disabled={values.length >= question.positions.length && !values.includes(token)}
            onClick={() => onAnswer(values.includes(token) ? values.filter((value) => value !== token) : [...values, token])}>
            {token}
          </button>)}
          <button type="button" className={fields.clear} disabled={!values.length} onClick={() => onAnswer([])}>Clear</button>
        </div>
      </>}
    </fieldset>
    <div role="status" className={submitted ? styles.feedback : undefined} data-outcome={submitted ? (checked ? 'correct' : 'incorrect') : undefined}>
      {submitted && <>
        <strong>{checked ? 'Correct.' : 'Not quite.'}</strong>
        {!checked && <span><b>Correct answer</b> · {describePracticeAnswer(question, expectedPracticeAnswer(question))}</span>}
        <span>{question.explanation}</span>
      </>}
    </div>
  </>
}
