export const topics = [
  {
    slug: 'systems',
    label: 'Systems',
    description: 'Tradeoffs across services, data, scaling, and reliability.',
    introduction: 'Build intuition for how services cooperate, where systems bottleneck, and how designs behave under change.',
    concepts: ['capacity', 'data boundaries', 'failure modes'],
    startingArticleId: '020',
  },
  {
    slug: 'ai-ml',
    label: 'AI / ML',
    description: 'Models, training, representations, and practical intuition.',
    introduction: 'Understand the ideas behind intelligent systems, from representations to training and generalization.',
    concepts: ['representations', 'training', 'generalization'],
    startingArticleId: '001',
  },
  {
    slug: 'computer-architecture',
    label: 'Computer architecture',
    description: 'The hardware layers that turn instructions into useful work.',
    introduction: 'Trace software behavior down to the hardware layers that execute instructions and move data.',
    concepts: ['CPU', 'memory', 'storage'],
    startingArticleId: '007',
  },
  {
    slug: 'networking',
    label: 'Networking',
    description: 'How requests travel, fail, recover, and reach the right service.',
    introduction: 'Follow a request across networks, protocols, and services—and see where latency and failure enter the path.',
    concepts: ['HTTP', 'DNS', 'routing'],
    startingArticleId: '020',
  },
  {
    slug: 'cloud',
    label: 'Cloud',
    description: 'Managed building blocks, deployment paths, and operational choices.',
    introduction: 'Learn the building blocks behind cloud systems and the operational tradeoffs they introduce.',
    concepts: ['managed services', 'containers', 'operations'],
    startingArticleId: '010',
  },
  {
    slug: 'security',
    label: 'Security',
    description: 'Identity, permissions, threats, and safer system boundaries.',
    introduction: 'Develop practical security intuition by separating identity, permission, trust, and threat boundaries.',
    concepts: ['identity', 'authorization', 'trust boundaries'],
    startingArticleId: '017',
  },
  {
    slug: 'data-structures-algorithms',
    label: 'Data Structures & Algorithms',
    description: 'Structures, algorithms, and the costs of organizing information.',
    introduction: 'Build working intuition for the structures and algorithms that shape how programs store, find, and transform data.',
    concepts: ['trees', 'invariants', 'complexity'],
    startingArticleId: 'binary-search-trees',
  },
] as const

export type TopicSlug = (typeof topics)[number]['slug']
export type Topic = (typeof topics)[number]

const topicRules: Record<TopicSlug, string[]> = {
  systems: ['System Design', 'Databases', 'Caching', 'Queues', 'Observability', 'SWE', 'Learning'],
  'ai-ml': ['AI', 'ML', 'Deep Learning', 'Transformers', 'NN'],
  'computer-architecture': ['Architecture'],
  networking: ['Networking', 'Web', 'API'],
  cloud: ['AWS', 'Cloud', 'Docker', 'DevOps', 'Linux'],
  security: ['Security'],
  'data-structures-algorithms': ['Data Structures', 'Algorithms', 'Trees', 'DSA'],
}

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug)
}

export function topicsForTags(tags: string[]): TopicSlug[] {
  return topics
    .filter((topic) => topicRules[topic.slug].some((rule) => tags.includes(rule)))
    .map((topic) => topic.slug)
}

export function topicLabel(slug: TopicSlug) {
  return getTopic(slug)?.label ?? slug
}

export const learnTopicHref = (slug: TopicSlug) => `/learn/topic/${slug}`

export function learnTopicFormulaHref(slug: TopicSlug) {
  return `/learn/topic/${slug}/formulas/`
}
