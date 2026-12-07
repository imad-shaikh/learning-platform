export const brand = {
  name: 'Stackwise',
  shortName: 'Stackwise',
  mark: 'SW',
  eyebrow: 'Engineering, made learnable.',
  description: 'Learn computer science through clear explanations, interactive simulations, and hands-on practice.',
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
