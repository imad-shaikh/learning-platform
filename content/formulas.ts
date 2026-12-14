export const lessonFormulas = [
  {
    id: 'hit-rate',
    lessonId: '019',
    anchor: 'formula-hit-rate',
    title: 'Hit rate',
    expression: {
      result: 'r',
      numerator: ['H'],
      denominator: ['H', '+', 'M'],
      spoken: 'Hit rate equals H divided by H plus M',
    },
    variables: [
      { symbol: 'r', meaning: 'Fraction of reads served from the cache', unit: 'unitless' },
      { symbol: 'H', meaning: 'Cache hits', unit: 'requests' },
      { symbol: 'M', meaning: 'Cache misses', unit: 'requests' },
    ],
    assumption: 'Count at least one request. Multiply the ratio by 100 to express it as a percentage.',
  },
  {
    id: 'mean-latency',
    lessonId: '019',
    anchor: 'formula-mean-latency',
    title: 'Mean latency',
    expression: {
      result: 'L',
      numerator: ['H', 'tₕ', '+', 'M', 'tₘ'],
      denominator: ['H', '+', 'M'],
      spoken: 'Mean latency equals H times hit latency plus M times miss latency, divided by H plus M',
    },
    variables: [
      { symbol: 'L', meaning: 'Mean request latency', unit: 'ms' },
      { symbol: 'H', meaning: 'Cache hits', unit: 'requests' },
      { symbol: 'M', meaning: 'Cache misses', unit: 'requests' },
      { symbol: 'tₕ', meaning: 'Time per hit', unit: 'ms' },
      { symbol: 'tₘ', meaning: 'Total time per miss, including its cache lookup', unit: 'ms' },
    ],
    assumption: 'Count at least one request. Model the time per hit and the time per miss as fixed.',
  },
] as const
