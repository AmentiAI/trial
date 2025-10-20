import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const GlobalSearchContext = createContext()

export function GlobalSearchProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const navigate = useNavigate()

  // Keyboard shortcut to open search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const searchableItems = [
    { title: 'Dashboard', path: '/', description: 'Overview and statistics', category: 'Pages' },
    { title: 'Pools', path: '/pools', description: 'Browse liquidity pools', category: 'Pages' },
    { title: 'Trading View', path: '/trading', description: 'Charts and trading', category: 'Pages' },
    { title: 'Leaderboard', path: '/leaderboard', description: 'Top performers', category: 'Pages' },
    { title: 'Token Explorer', path: '/tokens', description: 'Explore tokens', category: 'Pages' },
    { title: 'Pool Comparison', path: '/compare', description: 'Compare pools', category: 'Pages' },
    { title: 'Portfolio', path: '/portfolio', description: 'Your portfolio', category: 'Pages' },
    { title: 'LP Calculator', path: '/calculator', description: 'Calculate liquidity positions', category: 'Tools' },
    { title: 'Price Alerts', path: '/alerts', description: 'Manage price alerts', category: 'Tools' },
    { title: 'Swap Finder', path: '/swap', description: 'Find best swap routes', category: 'Tools' },
    { title: 'Address Explorer', path: '/address', description: 'Look up addresses', category: 'Tools' },
    { title: 'Holders', path: '/holders', description: 'View token holders', category: 'Data' },
    { title: 'Alkane Keys', path: '/keys', description: 'Browse alkane keys', category: 'Data' },
    { title: 'Favorites', path: '/favorites', description: 'Your favorites', category: 'Personal' },
    { title: 'Watchlist', path: '/watchlist', description: 'Your watchlist', category: 'Personal' },
    { title: 'Analytics', path: '/analytics', description: 'Advanced analytics', category: 'Data' },
  ]

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = searchableItems.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setResults(filtered)
    } else {
      setResults(searchableItems)
    }
  }, [searchQuery])

  const handleSelect = (path) => {
    navigate(path)
    setIsOpen(false)
    setSearchQuery('')
  }

  const value = {
    isOpen,
    setIsOpen,
    searchQuery,
    setSearchQuery,
    results,
    handleSelect,
  }

  return <GlobalSearchContext.Provider value={value}>{children}</GlobalSearchContext.Provider>
}

export function useGlobalSearch() {
  const context = useContext(GlobalSearchContext)
  if (!context) {
    throw new Error('useGlobalSearch must be used within a GlobalSearchProvider')
  }
  return context
}

