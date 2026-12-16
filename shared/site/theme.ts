export const readingThemeStorageKey = 'stackwise-reading-theme'
const previousThemeKeys = ['stackwise-theme', 'signal-forge-theme']

export const defaultTheme = 'dark'
export type Theme = 'light' | 'dark'

// Runs in the head of every exported page before the first paint.
export const themeInitializationScript = `
(() => {
  let theme = '${defaultTheme}';
  try {
    for (const key of ${JSON.stringify([readingThemeStorageKey, ...previousThemeKeys])}) {
      const value = localStorage.getItem(key);
      if (value === 'light' || value === 'dark') {
        theme = value;
        break;
      }
    }
  } catch {}
  document.documentElement.dataset.readingTheme = theme;
})();
`

export function currentReadingTheme(): Theme {
  return document.documentElement.dataset.readingTheme === 'light' ? 'light' : defaultTheme
}

export function setReadingTheme(theme: Theme) {
  document.documentElement.dataset.readingTheme = theme
  try {
    localStorage.setItem(readingThemeStorageKey, theme)
  } catch {
    // Storage may be blocked; the current page can still switch themes.
  }
}
