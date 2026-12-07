export const loadBalancingChallenge = {
  id: 'load-balancing-capacity-plan',
  title: 'Keep the service healthy under a traffic spike',
  prompt: 'Configure the simulation so it completes more requests than it drops during a sustained spike, then compare round robin with least connections.',
  requirements: [
    'Start with three healthy service instances.',
    'Increase arrival rate until queues become visible.',
    'Try at least two routing strategies and explain the metric tradeoff.',
    'Disable one instance briefly and observe recovery after it returns.',
  ],
  successSignal: 'A written explanation that connects capacity, queue depth, latency, and dropped requests.',
} as const
