export const themeStorageKey = 'stackwise-theme'
const legacyThemeStorageKey = 'signal-forge-theme'

export const defaultTheme = 'dark'
export type Theme = 'light' | 'dark'

// Runs in the head of every exported page before the first paint.
export const themeInitializationScript = `
(() => {
  let theme = '${defaultTheme}';
  try {
    for (const key of ${JSON.stringify([themeStorageKey, legacyThemeStorageKey])}) {
      const value = localStorage.getItem(key);
      if (value === 'light' || value === 'dark') {
        theme = value;
        break;
      }
    }
  } catch {}
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
})();
`

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : defaultTheme
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.classList.toggle('dark', theme === 'dark')
  try {
    localStorage.setItem(themeStorageKey, theme)
  } catch {
    // Storage may be blocked; the current page can still switch themes.
  }
}
