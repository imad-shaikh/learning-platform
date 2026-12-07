export const topics = [
  {
    slug: 'systems',
    label: 'Systems',
    description: 'Tradeoffs across services, data, scaling, and reliability.',
    accent: 'coral',
  },
  {
    slug: 'ai-ml',
    label: 'AI / ML',
    description: 'Models, training, representations, and practical intuition.',
    accent: 'violet',
  },
  {
    slug: 'computer-architecture',
    label: 'Computer architecture',
    description: 'The hardware layers that turn instructions into useful work.',
    accent: 'amber',
  },
  {
    slug: 'networking',
    label: 'Networking',
    description: 'How requests travel, fail, recover, and reach the right service.',
    accent: 'blue',
  },
  {
    slug: 'cloud',
    label: 'Cloud',
    description: 'Managed building blocks, deployment paths, and operational choices.',
    accent: 'green',
  },
  {
    slug: 'security',
    label: 'Security',
    description: 'Identity, permissions, threats, and safer system boundaries.',
    accent: 'pink',
  },
] as const

export type TopicSlug = (typeof topics)[number]['slug']

const topicRules: Record<TopicSlug, string[]> = {
  systems: ['System Design', 'Databases', 'Caching', 'Queues', 'Observability', 'SWE', 'Learning'],
  'ai-ml': ['AI', 'ML', 'Deep Learning', 'Transformers', 'NN'],
  'computer-architecture': ['Architecture'],
  networking: ['Networking', 'Web', 'API'],
  cloud: ['AWS', 'Cloud', 'Docker', 'DevOps', 'Linux'],
  security: ['Security'],
}

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug)
}

export function topicsForTags(tags: string[]): TopicSlug[] {
  return topics
    .filter((topic) => topicRules[topic.slug].some((rule) => tags.includes(rule)))
    .map((topic) => topic.slug)
}
