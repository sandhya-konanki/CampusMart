import { useState } from 'react'

function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('campusmart-theme') === 'dark'
  )

  function toggleTheme() {
    const nextTheme = darkMode ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    localStorage.setItem('campusmart-theme', nextTheme)
    setDarkMode(nextTheme === 'dark')
  }

  return (
    <button
      className="standalone-theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
      title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
    >
      {darkMode ? '☀️' : '🌙'}
    </button>
  )
}

export default ThemeToggle
