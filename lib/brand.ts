const wordmark = ['stk', 'wise'] as const

export const brand = {
  name: wordmark.join(''),
  wordmark,
  iconPath: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/icon.svg`,
  title: 'Learn computer science by doing.',
  description: 'Learn computer science through clear explanations, interactive simulations, and hands-on practice.',
  nav: [
    { label: 'Learn', href: '/learn' },
    { label: 'Playground', href: '/playground' },
    { label: 'Practice', href: '/practice' },
  ],
} as const

export type BrandSection = typeof brand.nav[number]['label']
