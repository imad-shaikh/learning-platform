export interface ReviewQuestion {
  id: string
  prompt: string
  options: Array<{ id: string; label: string }>
  correctOptionId: string
  explanation: string
}

export const loadBalancingQuestions: ReviewQuestion[] = [
  {
    id: 'load-balancing-responsibility',
    prompt: 'What is the primary responsibility of a load balancer?',
    options: [
      { id: 'a', label: 'Store every request for replay.' },
      { id: 'b', label: 'Distribute requests across available service instances.' },
      { id: 'c', label: 'Replace the need for health checks.' },
    ],
    correctOptionId: 'b',
    explanation: 'A load balancer selects a healthy target for each request. It does not replace capacity planning, health checks, or durable storage.',
  },
  {
    id: 'load-balancing-statelessness',
    prompt: 'Why does statelessness make horizontal scaling easier?',
    options: [
      { id: 'a', label: 'Any healthy instance can handle the next request.' },
      { id: 'b', label: 'It guarantees that databases cannot bottleneck.' },
      { id: 'c', label: 'It means instances never need to be replaced.' },
    ],
    correctOptionId: 'a',
    explanation: 'When session state is not pinned to one process, requests can move between interchangeable instances as capacity changes.',
  },
  {
    id: 'load-balancing-round-robin',
    prompt: 'What does round robin optimize for in its simplest form?',
    options: [
      { id: 'a', label: 'Sending every request to the fastest server.' },
      { id: 'b', label: 'A predictable rotation across eligible servers.' },
      { id: 'c', label: 'Keeping active connections equal at every instant.' },
    ],
    correctOptionId: 'b',
    explanation: 'Round robin rotates through eligible targets. It is simple and predictable, but it does not account for different request costs or current connections.',
  },
  {
    id: 'load-balancing-weighted',
    prompt: 'When is weighted round robin useful?',
    options: [
      { id: 'a', label: 'When all servers must receive exactly the same traffic.' },
      { id: 'b', label: 'When targets have different relative capacities.' },
      { id: 'c', label: 'When no health information is available.' },
    ],
    correctOptionId: 'b',
    explanation: 'Weights let a stronger or larger target receive a larger share while the router still follows a deterministic schedule.',
  },
  {
    id: 'load-balancing-least-connections',
    prompt: 'What signal does least connections use to choose a target?',
    options: [
      { id: 'a', label: 'The number of active requests on each eligible target.' },
      { id: 'b', label: 'The age of the deployment.' },
      { id: 'c', label: 'The alphabetical order of server names.' },
    ],
    correctOptionId: 'a',
    explanation: 'Least connections prefers the eligible server with the fewest active connections, using a stable tie-break when counts are equal.',
  },
  {
    id: 'load-balancing-queues',
    prompt: 'What happens when all healthy servers reach their active and queue capacity?',
    options: [
      { id: 'a', label: 'The system should accept unlimited work.' },
      { id: 'b', label: 'Requests must wait somewhere forever.' },
      { id: 'c', label: 'New requests should be rejected or dropped according to policy.' },
    ],
    correctOptionId: 'c',
    explanation: 'Bounded queues make overload visible. Dropping or rejecting excess work protects the system from unbounded memory and latency growth.',
  },
  {
    id: 'load-balancing-failure-recovery',
    prompt: 'What should happen when a target fails while it has unfinished work?',
    options: [
      { id: 'a', label: 'Keep routing new work to it until it recovers.' },
      { id: 'b', label: 'Remove it from eligibility and make unfinished work retryable or observable.' },
      { id: 'c', label: 'Assume every unfinished request completed successfully.' },
    ],
    correctOptionId: 'b',
    explanation: 'Health-aware routing removes failed targets. A real system needs an explicit retry or failure policy; this module requeues unfinished simulation work.',
  },
]

export const gradeAnswer = (question: ReviewQuestion, optionId: string) => ({
  correct: question.correctOptionId === optionId,
  explanation: question.explanation,
})
