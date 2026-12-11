import type { Metadata } from 'next'
import { HomeStack } from '@/components/homepage/home-stack'
import { brand } from '@/lib/brand'
import { sitePath } from '@/lib/site'

export const metadata: Metadata = {
  title: { absolute: `${brand.name} — ${brand.title}` },
  description: brand.description,
  alternates: { canonical: sitePath('/') },
}

export default function HomePage() {
  return <HomeStack />
}
