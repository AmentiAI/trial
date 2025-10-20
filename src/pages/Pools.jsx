import React, { useState, useEffect } from 'react'
import { Droplet, Search, RefreshCw, TrendingUp, TrendingDown, ExternalLink, Zap, Download } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { useToast } from '../contexts/ToastContext'
import { exportToCSV, exportToJSON, formatPoolsForExport } from '../utils/export'
import AdvancedFilter from '../components/AdvancedFilter'

const Pools = () => {
  const [pools, setPools] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('liquidity')
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [filters, setFilters] = useState({})
  const toast = useToast()

  const loadPools = async () => {
    try {
      setLoading(true)
      const data = await alkaneApi.getPools(50, currentPage)
      
      if (data && data.poolsArray) {
        setPools(data.poolsArray)
        setLastUpdate(new Date())
        toast.success(`Loaded ${data.poolsArray.length} pools`, 2000)
      }
    } catch (error) {
      console.error('Failed to load pools:', error)
      toast.error('Failed to load pools')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = (format) => {
    try {
      const exportData = formatPoolsForExport(filteredPools)
      if (format === 'csv') {
        exportToCSV(exportData, `alkanes-pools-${Date.now()}.csv`)
      } else {
        exportToJSON(filteredPools, `alkanes-pools-${Date.now()}.json`)
      }
      toast.success(`Exported ${filteredPools.length} pools as ${format.toUpperCase()}`)
    } catch (error) {
      toast.error('Export failed')
    }
  }

  const filterFields = [
    {
      name: 'source',
      label: 'Source',
      type: 'select',
      options: [
        { value: 'live', label: 'Live' },
        { value: 'archived', label: 'Archived' },
      ],
    },
    {
      name: 'minReserve',
      label: 'Minimum Reserve',
      type: 'number',
      placeholder: 'Enter minimum reserve',
    },
  ]

  // Auto-refresh every 5 seconds
  useAutoRefresh(loadPools, 5000)

  const filteredPools = pools.filter(pool => {
    const poolId = pool.pool || pool.alkane || ''
    const matchesSearch = poolId.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Apply advanced filters
    if (filters.source && pool.source !== filters.source) return false
    if (filters.minReserve && BigInt(pool.base_reserve) < BigInt(filters.minReserve)) return false
    
    return matchesSearch
  })

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            Liquidity Pools
          </h1>
          <p className="text-slate-400 mt-2">
            Auto-updating every 5s • Last: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
            <span className="text-sm text-slate-400">Live</span>
          </div>
          <div className="relative group">
            <button className="btn-secondary flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => handleExport('csv')}
                className="w-full text-left px-4 py-2 hover:bg-slate-800 transition-colors rounded-t-lg"
              >
                Export as CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                className="w-full text-left px-4 py-2 hover:bg-slate-800 transition-colors rounded-b-lg"
              >
                Export as JSON
              </button>
            </div>
          </div>
          <button onClick={loadPools} className="btn-primary flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Manual</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search pools by ID or alkane..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
          >
            <option value="liquidity">Sort by Liquidity</option>
            <option value="volume">Sort by Volume</option>
            <option value="apy">Sort by APY</option>
          </select>
          <AdvancedFilter
            fields={filterFields}
            onFilterChange={setFilters}
          />
        </div>
        {filteredPools.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-700">
            <p className="text-sm text-slate-400">
              Showing {filteredPools.length} of {pools.length} pools
            </p>
          </div>
        )}
      </div>

      {/* Pools Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-12 h-12 text-primary-500 animate-spin" />
        </div>
      ) : filteredPools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPools.map((pool, index) => {
            const formatReserve = (reserve) => {
              const num = BigInt(reserve)
              if (num > 1000000000000n) return (Number(num / 1000000000n) / 1000).toFixed(2) + 'T'
              if (num > 1000000000n) return (Number(num / 1000000n) / 1000).toFixed(2) + 'B'
              if (num > 1000000n) return (Number(num / 1000n) / 1000).toFixed(2) + 'M'
              if (num > 1000n) return (Number(num / 1n) / 1000).toFixed(2) + 'K'
              return num.toString()
            }

            const priceRatio = ((BigInt(pool.quote_reserve) * 1000n) / BigInt(pool.base_reserve)).toString()

            return (
              <div key={index} className="card hover:border-primary-500/50 transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                      <Droplet className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{pool.pool}</h3>
                      <p className="text-sm text-slate-400">{pool.base} / {pool.quote}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-primary-400 transition-colors" />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Base Reserve</span>
                    <span className="font-bold">{formatReserve(pool.base_reserve)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Quote Reserve</span>
                    <span className="font-bold">{formatReserve(pool.quote_reserve)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Price Ratio</span>
                    <span className="font-bold text-primary-400">{priceRatio}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Source</span>
                    <div className="flex items-center space-x-1">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${pool.source === 'live' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'}`}>
                        {pool.source}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-700">
                  <button className="w-full btn-primary text-sm">View Details</button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Droplet className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No pools found</p>
        </div>
      )}

      {/* Pagination */}
      {!loading && filteredPools.length > 0 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-slate-400">
            Page {currentPage}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Pools

