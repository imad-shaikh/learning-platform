import type { ReviewQuestion } from './types'

export type { ReviewQuestion } from './types'

export const loadBalancingQuestions: ReviewQuestion[] = [
  {
    id: 'load-balancing-responsibility',
    reference: { sectionId: 'what-a-load-balancer-does' },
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
    reference: { sectionId: 'keep-services-stateless' },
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
    reference: { sectionId: 'what-a-load-balancer-does', note: "Round robin selects eligible targets in a repeating order. It does not measure how much work each request requires." },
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
    reference: { sectionId: 'what-a-load-balancer-does', note: "Weighted round robin assigns each eligible target a relative weight, often based on capacity, and distributes a proportionate share of requests across the schedule." },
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
    reference: { sectionId: 'what-a-load-balancer-does', note: "Least connections selects a healthy target based on the current number of active connections. The simulation models active requests as that load signal." },
    prompt: 'In this simulator, what signal represents active connections?',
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
    reference: { sectionId: 'what-a-load-balancer-does', note: "A bounded queue limits outstanding work. Once eligible servers and their queues are full, an overload policy must reject, shed, or otherwise control new work rather than allow the backlog to grow indefinitely." },
    prompt: 'In this simulator, what happens when all healthy servers and queues are full?',
    options: [
      { id: 'a', label: 'The system should accept unlimited work.' },
      { id: 'b', label: 'Requests must wait somewhere forever.' },
      { id: 'c', label: 'The simulator drops new requests.' },
    ],
    correctOptionId: 'c',
    explanation: 'Bounded queues make overload visible. Dropping or rejecting excess work protects the system from unbounded memory and latency growth.',
  },
  {
    id: 'load-balancing-failure-recovery',
    reference: { sectionId: 'what-a-load-balancer-does', note: "Health checks determine routing eligibility, not whether unfinished work completed. The simulation tries to route unfinished work again and drops it if no target can admit it. Real services need explicit failure handling, retry limits, and idempotency where retries could repeat side effects." },
    prompt: 'What should happen when a target fails while it has unfinished work?',
    options: [
      { id: 'a', label: 'Keep routing new work to it until it recovers.' },
      { id: 'b', label: 'Remove it from eligibility and make unfinished work retryable or observable.' },
      { id: 'c', label: 'Assume every unfinished request completed successfully.' },
    ],
    correctOptionId: 'b',
    explanation: 'Health-aware routing removes failed targets. A real system needs an explicit retry or failure policy. This model tries to route unfinished work again and drops it if no eligible target can admit it.',
  },
]

export { gradeAnswer } from './types'
