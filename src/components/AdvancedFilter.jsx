import React, { useState } from 'react'
import { Filter, X, ChevronDown } from 'lucide-react'

export default function AdvancedFilter({ onFilterChange, fields = [] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [filters, setFilters] = useState({})

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleClearFilters = () => {
    setFilters({})
    onFilterChange({})
  }

  const activeFiltersCount = Object.values(filters).filter(v => v).length

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-secondary flex items-center space-x-2"
      >
        <Filter className="w-4 h-4" />
        <span>Filters</span>
        {activeFiltersCount > 0 && (
          <span className="bg-primary-500 text-white text-xs rounded-full px-2 py-0.5">
            {activeFiltersCount}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50 animate-scaleIn">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Advanced Filters</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {field.label}
                    </label>
                    {field.type === 'select' ? (
                      <select
                        value={filters[field.name] || ''}
                        onChange={(e) => handleFilterChange(field.name, e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-primary-500"
                      >
                        <option value="">All</option>
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'range' ? (
                      <div className="space-y-2">
                        <input
                          type="range"
                          min={field.min}
                          max={field.max}
                          step={field.step || 1}
                          value={filters[field.name] || field.min}
                          onChange={(e) => handleFilterChange(field.name, e.target.value)}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>{field.min}</span>
                          <span className="text-primary-400 font-medium">
                            {filters[field.name] || field.min}
                          </span>
                          <span>{field.max}</span>
                        </div>
                      </div>
                    ) : (
                      <input
                        type={field.type || 'text'}
                        value={filters[field.name] || ''}
                        onChange={(e) => handleFilterChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-primary-500"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex space-x-2 mt-4 pt-4 border-t border-slate-700">
                <button
                  onClick={handleClearFilters}
                  className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 btn-primary"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

