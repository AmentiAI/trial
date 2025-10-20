import React, { useEffect, useRef } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import { useGlobalSearch } from '../contexts/GlobalSearchContext'

export default function GlobalSearchModal() {
  const { isOpen, setIsOpen, searchQuery, setSearchQuery, results, handleSelect } = useGlobalSearch()
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  const groupedResults = results.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = []
    }
    acc[item.category].push(item)
    return acc
  }, {})

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />
      
      <div className="relative bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl animate-scaleIn">
        {/* Search Input */}
        <div className="flex items-center border-b border-slate-700 px-4">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pages, tools, features... (Ctrl+K)"
            className="flex-1 bg-transparent px-4 py-4 text-white placeholder-slate-400 outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-1 text-xs font-semibold text-slate-400 bg-slate-800 rounded">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2">
          {Object.entries(groupedResults).map(([category, items]) => (
            <div key={category} className="mb-4">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {category}
              </div>
              {items.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleSelect(item.path)}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex-1 text-left">
                    <div className="text-white font-medium">{item.title}</div>
                    <div className="text-sm text-slate-400">{item.description}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-primary-400 transition-colors" />
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-700 px-4 py-3 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <kbd className="px-2 py-1 bg-slate-800 rounded">↑↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center space-x-1">
              <kbd className="px-2 py-1 bg-slate-800 rounded">↵</kbd>
              <span>Select</span>
            </span>
          </div>
          <div>
            {results.length} result{results.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
    </div>
  )
}

