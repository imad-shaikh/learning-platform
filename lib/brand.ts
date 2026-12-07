export const brand = {
  name: 'Signal Forge',
  shortName: 'Forge',
  eyebrow: 'Engineering, made learnable.',
  description:
    'A focused place to build durable engineering intuition through clear explanations, small experiments, and deliberate practice.',
  loop: [
    { label: 'Learn', description: 'Build a mental model from a concise technical explanation.' },
    { label: 'Experiment', description: 'Change the system and see which tradeoffs emerge.' },
    { label: 'Practice', description: 'Retrieve the idea, explain it, and apply it under pressure.' },
  ],
  nav: [
    { label: 'Learn', href: '/learn' },
    { label: 'Playground', href: '/playground' },
    { label: 'Practice', href: '/practice' },
  ],
} as const
