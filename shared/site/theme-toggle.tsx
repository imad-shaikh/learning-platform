'use client'

import { currentReadingTheme, setReadingTheme } from '@/shared/site/theme'

export function ThemeToggle() {
  function toggleTheme() {
    setReadingTheme(currentReadingTheme() === 'dark' ? 'light' : 'dark')
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme">
      <svg data-theme-icon="dark" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </svg>
      <svg data-theme-icon="light" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.4 15A9 9 0 0 1 9 3.6 9 9 0 1 0 20.4 15Z" />
      </svg>
    </button>
  )
}
