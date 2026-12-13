import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { sitePath, siteUrl } from '@/lib/site'
import { defaultTheme, themeInitializationScript } from '@/lib/theme'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: brand.name,
  title: {
    default: `${brand.name} — ${brand.title}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  icons: { icon: process.env.NEXT_PUBLIC_BASE_PATH ? sitePath('/icon.svg') : '/icon.svg' },
  alternates: { canonical: sitePath('/') },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={defaultTheme} data-theme={defaultTheme} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} /></head>
      <body>{children}</body>
    </html>
  )
}
