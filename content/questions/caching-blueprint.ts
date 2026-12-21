// Order and threshold for the Caching review pilot.
export const cachingBlueprint = {
  families: [
    'read-through-owner', 'write-ack', 'lru-order', 'fifo-trace', 'lfu-tie',
    'capacity-trace', 'metric-calculation', 'latency-transfer', 'invalidation-transfer', 'ttl-tradeoff',
  ],
  passingScore: 8,
  standardSize: 10,
  timedSize: 6,
} as const
