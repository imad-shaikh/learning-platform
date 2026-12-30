import type { PracticeQuestion } from './types'

export const cachingLruGetQuestion = {
  id: 'caching-lru-get-recency',
  family: 'lru-order',
  title: 'Missing recency update',
  kind: 'choice',
  prompt: 'Which key does put(P) evict if get(K) returns its value without refreshing recency?',
  facts: [
    ['Full cache, least to most recent', 'K, M, N'],
    ['Operations in order', 'get(K), put(M), put(P)'],
    ['Writes', 'put(M) updates M and makes it most recent. put(P) inserts P.'],
  ],
  options: [
    { id: 'a', label: 'M' },
    { id: 'b', label: 'N' },
    { id: 'c', label: 'K' },
  ],
  correctOptionId: 'c',
  explanation: 'The hit leaves K least recent. Updating M puts it at the most recent end, leaving K, N, M. Inserting P evicts K. With a recency update on the hit, N would be evicted.',
  reference: { sectionId: 'least-recently-used-lru' },
} satisfies PracticeQuestion
