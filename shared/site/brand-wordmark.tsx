import { brand } from '@/shared/site/brand'

export function BrandWordmark() {
  return <span>{brand.wordmark[0]}<span className="brand-wordmark-accent">{brand.wordmark[1]}</span></span>
}
