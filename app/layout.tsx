import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import './globals.css'

export const metadata: Metadata = {
  applicationName: brand.name,
  title: {
    default: `${brand.name} — ${brand.eyebrow}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>
}
