import Link from 'next/link'
import { brand, type BrandSection } from '@/shared/site/brand'
import { PrimaryNavigation } from '@/shared/site/primary-navigation'
import { BrandWordmark } from '@/shared/site/brand-wordmark'
import { StackMark } from '@/shared/site/stack-mark'
import { ThemeToggle } from '@/shared/site/theme-toggle'

export function SiteHeader({ active, sectionHome, reading }: { active: BrandSection; sectionHome?: boolean; reading?: boolean }) {
  return (
    <header className="site-header">
      <Link prefetch={false} href="/" className="brand-lockup" aria-label={`${brand.name} home`}>
        <StackMark />
        <BrandWordmark />
      </Link>
      <PrimaryNavigation className="site-nav" linkClassName="nav-link" active={active} sectionHome={sectionHome} />
      {reading && <ThemeToggle />}
    </header>
  )
}
