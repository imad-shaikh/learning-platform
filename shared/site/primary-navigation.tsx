import Link from 'next/link'
import { brand, type BrandSection } from '@/shared/site/brand'

export function PrimaryNavigation({
  className,
  linkClassName,
  active,
  sectionHome = false,
}: {
  className: string
  linkClassName?: string
  active?: BrandSection
  sectionHome?: boolean
}) {
  return (
    <nav className={className} aria-label="Primary navigation">
      {brand.nav.map(({ href, label }) => (
        <Link key={href} href={href} prefetch={false} className={linkClassName} aria-current={label === active ? (sectionHome ? 'page' : 'location') : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
