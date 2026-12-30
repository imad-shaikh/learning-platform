'use client'

import { useState } from 'react'
import { LruGetLearn } from './learn'
import { LruGetPractice } from './practice-fixture'
import styles from './preview.module.css'

const steps = ['Learn', 'Practice', 'Write it'] as const
const helpers = [
  ['self.contains(key)', 'Test whether the key exists.'],
  ['self.value(key)', 'Read an existing value without changing recency.'],
  ['self.mark_mru(key)', 'Move an existing key to the most-recent end.'],
  ['MISS', 'A sentinel for an absent key. Compare it with is.'],
] as const

function WriteIt({ stub, tests, download }: { stub: string; tests: string; download: string }) {
  return (
    <>
      <h2 id="write-heading">Implement <code>get(key)</code></h2>
      <p>Download the starter, complete <code>LRUCache.get</code>, and run <code>python3 lru_get.py</code>.</p>
      <div className={styles.writeGrid}>
        <section aria-labelledby="stub-heading">
          <h3 id="stub-heading">Python stub</h3>
          <pre className={styles.python}><code>{stub}</code></pre>
          <a className="button button-primary" download="lru_get.py" href={download}>Download Python starter</a>
        </section>
        <section aria-labelledby="helpers-heading">
          <h3 id="helpers-heading">Available helpers</h3>
          <dl className={styles.helpers}>
            {helpers.map(([name, description]) => <div key={name}>
              <dt><code>{name}</code></dt><dd>{description}</dd>
            </div>)}
          </dl>
        </section>
        <section className={styles.tests} aria-labelledby="tests-heading">
          <h3 id="tests-heading">Two test cases</h3>
          <pre className={styles.python}><code>{tests}</code></pre>
        </section>
      </div>
    </>
  )
}

export function LruGetPreview(props: { stub: string; tests: string; download: string }) {
  const [step, setStep] = useState<(typeof steps)[number]>('Learn')

  return (
    <main className={styles.preview}>
      <header className={styles.intro}>
        <h1>LRU <code>get(key)</code></h1>
        <p>Implement a cache lookup that updates recency on a hit.</p>
      </header>

      <nav aria-label="Exercise steps" className={styles.steps}>
        <ol>
          {steps.map((label, index) => <li key={label}>
            <button type="button" aria-current={label === step ? 'step' : undefined}
              onClick={() => setStep(label)}>
              <span aria-hidden="true">{index + 1}</span>{label}
            </button>
          </li>)}
        </ol>
      </nav>

      <section className={styles.stage} aria-labelledby="learn-heading" hidden={step !== 'Learn'}><LruGetLearn /></section>
      <section className={styles.stage} aria-labelledby="practice-heading" hidden={step !== 'Practice'}><LruGetPractice /></section>
      <section className={styles.stage} aria-labelledby="write-heading" hidden={step !== 'Write it'}><WriteIt {...props} /></section>
    </main>
  )
}
