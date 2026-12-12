'use client'

import { useEffect, useState } from 'react'

const themeStorageKey = 'stackwise-theme'
const legacyThemeStorageKey = 'signal-forge-theme'

export function ThemeToggle({
  className = 'theme-toggle',
  defaultDark = false,
  iconOnly = false,
}: { className?: string; defaultDark?: boolean; iconOnly?: boolean } = {}) {
  const [isDark, setIsDark] = useState(defaultDark)

  useEffect(() => {
    const saved = window.localStorage.getItem(themeStorageKey) ?? window.localStorage.getItem(legacyThemeStorageKey)
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const nextIsDark = saved ? saved === 'dark' : defaultDark || prefersDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    setIsDark(nextIsDark)
  }, [defaultDark])

  function toggleTheme() {
    const nextIsDark = !isDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    window.localStorage.setItem(themeStorageKey, nextIsDark ? 'dark' : 'light')
    setIsDark(nextIsDark)
  }

  return (
    <button type="button" className={className} data-theme={isDark ? 'dark' : 'light'} onClick={toggleTheme} aria-label="Toggle color theme" title={iconOnly ? (isDark ? 'Use light theme' : 'Use dark theme') : undefined}>
      {iconOnly ? (
        <svg key={isDark ? 'sun' : 'moon'} viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {isDark ? <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
          </> : <path d="M20.4 15A9 9 0 0 1 9 3.6 9 9 0 1 0 20.4 15Z" />}
        </svg>
      ) : <span aria-hidden="true">{isDark ? '☼' : '☾'}</span>}
      {!iconOnly && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  )
}
