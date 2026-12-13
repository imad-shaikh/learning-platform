import type { ReviewQuestion } from '@/content/questions/types'

export function QuizAnswers({
  question, selectedOption, submitted, result, selectAnswer, outcomeMarks = false,
}: {
  question: ReviewQuestion
  selectedOption: string | null
  submitted: boolean
  result: { correct: boolean; explanation: string } | null
  selectAnswer: (option: string) => void
  outcomeMarks?: boolean
}) {
  return (
    <>
      <div className="answer-list">
        {question.options.map((option) => {
          const selected = selectedOption === option.id
          const correct = submitted && option.id === question.correctOptionId
          const outcome = correct ? 'correct' : submitted && selected ? 'incorrect' : undefined
          return (
            <button
              key={option.id}
              type="button"
              className={`answer-option ${selected ? 'answer-option-selected' : ''} ${correct ? 'answer-option-correct' : ''}`}
              aria-pressed={selected}
              disabled={submitted}
              data-outcome={outcomeMarks ? outcome : undefined}
              onClick={() => selectAnswer(option.id)}
            >
              <span className="answer-letter">{option.id.toUpperCase()}</span>{option.label}
              {outcomeMarks && outcome && <span className="answer-outcome" aria-hidden="true">{correct ? 'Correct answer' : 'Your answer'}</span>}
            </button>
          )
        })}
      </div>
      {result && (
        <div className={`answer-feedback ${result.correct ? 'answer-feedback-correct' : 'answer-feedback-incorrect'}`} role="status">
          <strong>{result.correct ? 'Correct.' : 'Not quite.'}</strong>
          <span>{result.explanation}</span>
        </div>
      )}
    </>
  )
}
