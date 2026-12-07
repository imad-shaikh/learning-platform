import Link from 'next/link'
import { brand } from '@/lib/brand'
import { ThemeToggle } from '@/components/theme-toggle'

export function SiteHeader({ active }: { active?: string }) {
  return (
    <header className="site-header">
      <Link href="/" className="brand-lockup" aria-label={`${brand.name} home`}>
        <span className="brand-glyph" aria-hidden="true">
          {brand.mark}
        </span>
        <span>
          <span className="brand-name">{brand.name}</span>
          <span className="brand-caption">{brand.eyebrow}</span>
        </span>
      </Link>

      <nav className="site-nav" aria-label="Primary navigation">
        {brand.nav.map((item) => (
          <Link key={item.href} href={item.href} className={active === item.label ? 'nav-link active' : 'nav-link'}>
            {item.label}
          </Link>
        ))}
      </nav>

      <ThemeToggle />
    </header>
  )
}
