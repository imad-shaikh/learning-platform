import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: `${brand.name} — ${brand.eyebrow}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>
}
