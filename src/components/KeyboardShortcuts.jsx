import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Keyboard, X } from 'lucide-react'

export default function KeyboardShortcuts() {
  const [showHelp, setShowHelp] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Show help modal with ?
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const target = e.target
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return
        e.preventDefault()
        setShowHelp(true)
        return
      }

      // Only handle shortcuts if Ctrl/Cmd is not pressed
      if (e.ctrlKey || e.metaKey) return
      
      // Ignore if user is typing in an input
      const target = e.target
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      switch (e.key) {
        case 'h':
          navigate('/')
          break
        case 'p':
          navigate('/pools')
          break
        case 't':
          navigate('/trading')
          break
        case 'l':
          navigate('/leaderboard')
          break
        case 'c':
          navigate('/compare')
          break
        case 'a':
          navigate('/alerts')
          break
        case 's':
          navigate('/swap')
          break
        case 'w':
          navigate('/watchlist')
          break
        case 'f':
          navigate('/favorites')
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate])

  const shortcuts = [
    { key: 'Ctrl/Cmd + K', description: 'Open search' },
    { key: '?', description: 'Show keyboard shortcuts' },
    { key: 'H', description: 'Go to Dashboard' },
    { key: 'P', description: 'Go to Pools' },
    { key: 'T', description: 'Go to Trading' },
    { key: 'L', description: 'Go to Leaderboard' },
    { key: 'C', description: 'Go to Comparison' },
    { key: 'A', description: 'Go to Alerts' },
    { key: 'S', description: 'Go to Swap Finder' },
    { key: 'W', description: 'Go to Watchlist' },
    { key: 'F', description: 'Go to Favorites' },
    { key: 'Esc', description: 'Close modals' },
  ]

  if (!showHelp) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setShowHelp(false)}
      />
      
      <div className="relative bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg animate-scaleIn">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <Keyboard className="w-6 h-6 text-primary-400" />
            <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={() => setShowHelp(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="p-6 max-h-96 overflow-y-auto">
          <div className="space-y-3">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg"
              >
                <span className="text-slate-300">{shortcut.description}</span>
                <kbd className="px-3 py-1.5 bg-slate-700 text-white rounded font-mono text-sm">
                  {shortcut.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700">
          <p className="text-sm text-slate-400 text-center">
            Press <kbd className="px-2 py-1 bg-slate-800 rounded">Esc</kbd> to close
          </p>
        </div>
      </div>
    </div>
  )
}

