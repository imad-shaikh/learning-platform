import Link from 'next/link'
import { brand, type BrandSection } from '@/lib/brand'
import { PrimaryNavigation } from '@/components/primary-navigation'
import { StackMark } from '@/components/stack-mark'
import { ThemeToggle } from '@/components/theme-toggle'

export function SiteHeader({ active, sectionHome, reading }: { active: BrandSection; sectionHome?: boolean; reading?: boolean }) {
  return (
    <header className="site-header">
      <Link prefetch={false} href="/" className="brand-lockup" aria-label={`${brand.name} home`}>
        <StackMark />
        {brand.name}
      </Link>
      <PrimaryNavigation className="site-nav" linkClassName="nav-link" active={active} sectionHome={sectionHome} />
      {reading && <ThemeToggle />}
    </header>
  )
}
