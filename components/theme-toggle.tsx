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
      <span aria-hidden="true">{isDark ? '☼' : '☾'}</span>
      {!iconOnly && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  )
}
