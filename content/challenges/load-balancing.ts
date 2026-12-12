export const loadBalancingChallenge = {
  id: 'load-balancing-capacity-plan',
  title: 'Keep the service healthy under a traffic spike',
  prompt: 'Configure the simulation so it completes more requests than it drops during a two-second traffic spike, then compare round robin with least connections.',
  requirements: [
    'Start with three healthy service instances.',
    'Increase arrival rate until queues become visible.',
    'Reset before switching strategies. Keep all other settings fixed and compare at 2.0 seconds.',
    'Disable one instance briefly and observe recovery after it returns.',
  ],
  successSignal: 'A written explanation that connects capacity, queue depth, latency, and dropped requests.',
} as const
