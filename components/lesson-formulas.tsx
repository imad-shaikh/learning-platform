import Link from 'next/link'
import { createElement, Fragment } from 'react'
import type { lessonFormulas } from '@/content/formulas'
import styles from './lesson-formulas.module.css'

type Formula = (typeof lessonFormulas)[number]

function term(symbol: string) {
  if (symbol === 'tₕ' || symbol === 'tₘ') {
    return createElement('msub', null, createElement('mi', null, 't'), createElement('mi', null, symbol === 'tₕ' ? 'h' : 'm'))
  }
  return createElement(symbol === '+' ? 'mo' : 'mi', null, symbol)
}

function fractionLine(symbols: readonly string[]) {
  return createElement('mrow', null, symbols.map((symbol, index) => <Fragment key={index}>{term(symbol)}</Fragment>))
}

export function LessonFormula({ formula, canonical, lessonTitle }: {
  formula: Formula
  canonical?: boolean
  lessonTitle?: string
}) {
  const { anchor, title, expression, variables } = formula
  return (
    <div className={styles.formula} id={canonical ? anchor : undefined}>
      <h3>{title}</h3>
      {createElement('math', { display: 'block', 'aria-label': expression.spoken },
        term(expression.result), createElement('mo', null, '='),
        createElement('mfrac', null, fractionLine(expression.numerator), fractionLine(expression.denominator)))}
      <dl>
        {variables.map(({ symbol, meaning, unit }) => (
          <Fragment key={symbol}><dt>{symbol}</dt><dd>{meaning}{unit && ` (${unit})`}</dd></Fragment>
        ))}
      </dl>
      {lessonTitle && <Link className={styles.textLink} href={`/learn/${formula.lessonId}/#${anchor}`}
        aria-label={`View ${title} explanation in ${lessonTitle}`}>View explanation in {lessonTitle} ↗</Link>}
    </div>
  )
}
