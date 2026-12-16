import { brand } from '@/shared/site/brand'

export function StackMark() {
  return (
    <svg viewBox="0 0 36 32" strokeWidth="1.7" fill="var(--mark-fill, var(--background))" aria-hidden="true">
      <use href={`${brand.iconPath}#stack-mark`} />
    </svg>
  )
}
