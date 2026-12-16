import type { Metadata } from 'next'
import { HomeStack } from '@/features/home/home-stack'
import { brand } from '@/shared/site/brand'
import { sitePath } from '@/shared/site/site'

export const metadata: Metadata = {
  title: { absolute: `${brand.name} — ${brand.title}` },
  description: brand.description,
  alternates: { canonical: sitePath('/') },
}

export default function HomePage() {
  return <HomeStack />
}
