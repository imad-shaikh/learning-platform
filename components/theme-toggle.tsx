'use client'

import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem('signal-forge-theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const nextIsDark = saved ? saved === 'dark' : prefersDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    setIsDark(nextIsDark)
  }, [])

  function toggleTheme() {
    const nextIsDark = !isDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    window.localStorage.setItem('signal-forge-theme', nextIsDark ? 'dark' : 'light')
    setIsDark(nextIsDark)
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme">
      <span aria-hidden="true">{isDark ? '☼' : '☾'}</span>
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  )
}
