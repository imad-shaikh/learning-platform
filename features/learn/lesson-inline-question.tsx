import { InlineQuestion } from '@/features/assessment/inline-question'

// MDX intentionally strips JavaScript attribute expressions. A static JSON
// string keeps authoring declarative without weakening that boundary.
export function LessonInlineQuestion({ prompt, options, answer, explanation, kind }: {
  prompt: string
  options: string
  answer: string
  explanation: string
  kind?: 'Question' | 'Consider'
}) {
  let choices: unknown
  try {
    choices = JSON.parse(options)
  } catch {
    throw new Error('InlineQuestion options must be a JSON string array')
  }
  if (!Array.isArray(choices) || choices.length < 2 ||
      choices.some(choice => typeof choice !== 'string' || !choice.trim()) ||
      new Set(choices).size !== choices.length || !choices.includes(answer) ||
      !prompt?.trim() || !explanation?.trim() ||
      (kind !== undefined && kind !== 'Question' && kind !== 'Consider')) {
    throw new Error('Invalid lesson InlineQuestion prompt, choices, answer, explanation or kind')
  }
  return <InlineQuestion prompt={prompt} options={choices} answer={answer} explanation={explanation} kind={kind} />
}
