export interface CachingQuestionOption {
  id: string
  label: string
}

export interface CachingQuestion {
  id: string
  prompt: string
  options: CachingQuestionOption[]
  correctOptionId: string
  explanation: string
}

export const cachingQuestions: CachingQuestion[] = [
  {
    id: 'caching-first-check',
    prompt: 'What happens on a cache hit?',
    options: [
      { id: 'a', label: 'The value is served from the cache without querying the database.' },
      { id: 'b', label: 'The cache deletes the value and starts a database write.' },
      { id: 'c', label: 'The request must wait for every backend to respond.' },
    ],
    correctOptionId: 'a',
    explanation: 'A hit means the requested key is already cached, so the fast copy can satisfy the read directly.',
  },
  {
    id: 'caching-miss-path',
    prompt: 'What is the usual cache-aside behavior after a miss?',
    options: [
      { id: 'a', label: 'Return an empty response and never consult the source.' },
      { id: 'b', label: 'Read the source, return the value, and populate the cache.' },
      { id: 'c', label: 'Evict every cached key before reading the source.' },
    ],
    correctOptionId: 'b',
    explanation: 'Cache-aside reads the backing source on a miss, then stores the result so later requests may hit.',
  },
  {
    id: 'caching-lru',
    prompt: 'Which key does LRU evict when a full cache receives a new key?',
    options: [
      { id: 'a', label: 'The key used most recently.' },
      { id: 'b', label: 'The key that has been unused for the longest time.' },
      { id: 'c', label: 'A random key chosen on every request.' },
    ],
    correctOptionId: 'b',
    explanation: 'Least recently used eviction removes the entry with the oldest access time to make room for new data.',
  },
  {
    id: 'caching-capacity',
    prompt: 'What tradeoff does a larger cache capacity usually introduce?',
    options: [
      { id: 'a', label: 'It can improve hit rate but consumes more memory.' },
      { id: 'b', label: 'It guarantees that every value is always fresh.' },
      { id: 'c', label: 'It makes cache misses impossible.' },
    ],
    correctOptionId: 'a',
    explanation: 'More capacity can retain more working-set data, but it increases memory use and does not solve staleness.',
  },
  {
    id: 'caching-staleness',
    prompt: 'Why is cache invalidation part of cache design?',
    options: [
      { id: 'a', label: 'Cached copies can outlive changes in the source data.' },
      { id: 'b', label: 'Caches only store values that are already invalid.' },
      { id: 'c', label: 'Invalidation increases the cache hit rate by definition.' },
    ],
    correctOptionId: 'a',
    explanation: 'A cached value may become stale after the source changes, so systems need expiration or explicit invalidation rules.',
  },
  {
    id: 'caching-measurement',
    prompt: 'Which metric best shows whether a read cache is helping its workload?',
    options: [
      { id: 'a', label: 'Cache hit rate together with latency and source-load measurements.' },
      { id: 'b', label: 'The number of UI buttons on the cache page.' },
      { id: 'c', label: 'Only the cache capacity, without request outcomes.' },
    ],
    correctOptionId: 'a',
    explanation: 'Hit rate is useful, but latency and backing-source load reveal whether the cache improves the real system.',
  },
]

export const gradeCachingAnswer = (question: CachingQuestion, optionId: string) => ({
  correct: question.correctOptionId === optionId,
  explanation: question.explanation,
})
