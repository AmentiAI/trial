import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const themes = {
  dark: {
    name: 'Dark',
    primary: 'primary',
    background: 'bg-slate-950',
    card: 'bg-slate-900',
    text: 'text-white',
    textSecondary: 'text-slate-400',
    border: 'border-slate-800',
  },
  light: {
    name: 'Light',
    primary: 'blue',
    background: 'bg-gray-50',
    card: 'bg-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-gray-200',
  },
  midnight: {
    name: 'Midnight',
    primary: 'purple',
    background: 'bg-indigo-950',
    card: 'bg-indigo-900',
    text: 'text-white',
    textSecondary: 'text-indigo-300',
    border: 'border-indigo-800',
  },
  ocean: {
    name: 'Ocean',
    primary: 'cyan',
    background: 'bg-blue-950',
    card: 'bg-blue-900',
    text: 'text-white',
    textSecondary: 'text-blue-300',
    border: 'border-blue-800',
  },
  forest: {
    name: 'Forest',
    primary: 'emerald',
    background: 'bg-green-950',
    card: 'bg-green-900',
    text: 'text-white',
    textSecondary: 'text-green-300',
    border: 'border-green-800',
  },
}

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('dark')
  const [fontSize, setFontSize] = useState('normal')
  const [compactMode, setCompactMode] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('alkanes-theme') || 'dark'
    const savedFontSize = localStorage.getItem('alkanes-fontSize') || 'normal'
    const savedCompactMode = localStorage.getItem('alkanes-compactMode') === 'true'
    
    setCurrentTheme(savedTheme)
    setFontSize(savedFontSize)
    setCompactMode(savedCompactMode)
    
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', savedTheme)
    document.documentElement.setAttribute('data-font-size', savedFontSize)
    document.documentElement.setAttribute('data-compact', savedCompactMode)
  }, [])

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName)
    localStorage.setItem('alkanes-theme', themeName)
    document.documentElement.setAttribute('data-theme', themeName)
  }

  const changeFontSize = (size) => {
    setFontSize(size)
    localStorage.setItem('alkanes-fontSize', size)
    document.documentElement.setAttribute('data-font-size', size)
  }

  const toggleCompactMode = () => {
    const newCompactMode = !compactMode
    setCompactMode(newCompactMode)
    localStorage.setItem('alkanes-compactMode', newCompactMode)
    document.documentElement.setAttribute('data-compact', newCompactMode)
  }

  const value = {
    currentTheme,
    theme: themes[currentTheme],
    changeTheme,
    fontSize,
    changeFontSize,
    compactMode,
    toggleCompactMode,
    availableThemes: Object.keys(themes),
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

