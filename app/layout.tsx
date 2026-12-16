import type { Metadata } from 'next'
import { brand } from '@/shared/site/brand'
import { sitePath, siteUrl } from '@/shared/site/site'
import { defaultTheme, themeInitializationScript } from '@/shared/site/theme'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: brand.name,
  title: {
    default: `${brand.name} — ${brand.title}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  icons: { icon: brand.iconPath },
  alternates: { canonical: sitePath('/') },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-reading-theme={defaultTheme} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} /></head>
      <body>{children}</body>
    </html>
  )
}
