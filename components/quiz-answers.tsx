import type { ReviewQuestion } from '@/content/questions/types'

export function QuizAnswers({
  question, selectedOption, submitted, result, selectAnswer,
}: {
  question: ReviewQuestion
  selectedOption: string | null
  submitted: boolean
  result: { correct: boolean; explanation: string } | null
  selectAnswer: (option: string) => void
}) {
  return (
    <>
      <div className="answer-list">
        {question.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`answer-option ${selectedOption === option.id ? 'answer-option-selected' : ''} ${submitted && option.id === question.correctOptionId ? 'answer-option-correct' : ''}`}
            aria-pressed={selectedOption === option.id}
            disabled={submitted}
            onClick={() => selectAnswer(option.id)}
          >
            <span className="answer-letter">{option.id.toUpperCase()}</span>{option.label}
          </button>
        ))}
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
