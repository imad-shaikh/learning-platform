import type { ReviewQuestion } from './types'

export type CachingQuestion = ReviewQuestion
export type { ReviewQuestion } from './types'

export const cachingQuestions: CachingQuestion[] = [
  {
    id: 'caching-first-check',
    reference: { sectionId: 'a-common-pattern' },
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
    reference: { sectionId: 'a-common-pattern' },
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
    reference: { sectionId: 'a-common-pattern', note: "A cache with limited capacity needs an eviction policy. LRU (least recently used) tracks access recency and removes the least recently accessed entry when a new entry needs room." },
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
    reference: { sectionId: 'a-common-pattern', note: "Capacity limits how much of the active working set can remain cached. Increasing capacity costs memory and can reduce misses, but freshness is a separate concern." },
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
    reference: { sectionId: 'freshness-is-the-hard-part' },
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
    reference: { sectionId: 'freshness-is-the-hard-part', note: "Measure hit rate alongside request latency, eviction rate, and traffic to the backing source. A high hit rate alone does not guarantee a faster or less expensive system." },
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

export { gradeAnswer as gradeCachingAnswer } from './types'
