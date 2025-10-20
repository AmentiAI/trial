import React, { useState } from 'react'
import { Users, Search, Trophy, TrendingUp, PieChart } from 'lucide-react'
import alkaneApi from '../utils/api'

const Holders = () => {
  const [alkane, setAlkane] = useState('2:68441')
  const [holders, setHolders] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalSupply, setTotalSupply] = useState(0)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!alkane) return

    try {
      setLoading(true)
      const data = await alkaneApi.getHolders(alkane, 50, currentPage)
      
      if (data && data.items && Array.isArray(data.items)) {
        setHolders(data.items)
        // Calculate total supply from holders
        const total = data.items.reduce((acc, holder) => {
          return acc + BigInt(holder.amount || 0)
        }, 0n)
        setTotalSupply(Number(total))
      }
    } catch (error) {
      console.error('Failed to fetch holders:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTopHolderBadge = (index) => {
    if (index === 0) return { icon: '🥇', color: 'text-yellow-400', bg: 'bg-yellow-500/20' }
    if (index === 1) return { icon: '🥈', color: 'text-slate-300', bg: 'bg-slate-500/20' }
    if (index === 2) return { icon: '🥉', color: 'text-orange-400', bg: 'bg-orange-500/20' }
    return null
  }

  const calculatePercentage = (balance) => {
    if (!totalSupply || totalSupply === 0) return 0
    return ((balance / totalSupply) * 100).toFixed(2)
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Holders Explorer
        </h1>
        <p className="text-slate-400 mt-2">View token distribution and top holders</p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Enter alkane ID (e.g., 2:68441)"
              value={alkane}
              onChange={(e) => setAlkane(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Loading...' : 'Search'}
          </button>
        </form>
      </div>

      {/* Stats Cards */}
      {holders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Holders</p>
                <p className="text-3xl font-bold mt-1">{holders.length}</p>
              </div>
              <Users className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Supply</p>
                <p className="text-3xl font-bold mt-1">
                  {(totalSupply / 1e8).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <PieChart className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Top Holder %</p>
                <p className="text-3xl font-bold mt-1">
                  {holders[0] ? calculatePercentage(holders[0].amount) : 0}%
                </p>
              </div>
              <Trophy className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
        </div>
      )}

      {/* Holders Table */}
      {holders.length > 0 ? (
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Top Holders</h2>
          <div className="space-y-3">
            {holders.map((holder, index) => {
              const badge = getTopHolderBadge(index)
              const percentage = calculatePercentage(holder.amount || 0)
              const formatAmount = (amount) => {
                const num = parseFloat(amount) / 1e8 // Assuming 8 decimals
                if (num > 1000) return num.toLocaleString(undefined, { maximumFractionDigits: 2 })
                return num.toFixed(2)
              }
              
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg hover:bg-slate-900/70 transition-all group"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="flex items-center space-x-3 min-w-[60px]">
                      {badge ? (
                        <div className={`w-12 h-12 ${badge.bg} rounded-full flex items-center justify-center text-2xl`}>
                          {badge.icon}
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center">
                          <span className="font-bold text-slate-400">#{index + 1}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm truncate group-hover:text-primary-400 transition-colors">
                        {holder.address}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {percentage}% of total supply
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-primary-400">
                      {formatAmount(holder.amount)}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">tokens</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Distribution Chart */}
          <div className="mt-8 pt-8 border-t border-slate-700">
            <h3 className="text-lg font-bold mb-4">Distribution Visualization</h3>
            <div className="space-y-2">
              {holders.slice(0, 10).map((holder, index) => {
                const percentage = calculatePercentage(holder.amount || 0)
                return (
                  <div key={index} className="flex items-center space-x-3">
                    <span className="text-sm text-slate-400 w-12">#{index + 1}</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-8 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-primary-600 h-full flex items-center px-3 transition-all duration-500"
                        style={{ width: `${Math.max(percentage, 2)}%` }}
                      >
                        <span className="text-xs font-medium text-white">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ) : !loading ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">Enter an alkane ID to view holders</p>
          <p className="text-sm text-slate-500">Try searching for "2:68441"</p>
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Loading holders data...</p>
        </div>
      )}

      {/* Pagination */}
      {holders.length > 0 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => {
              setCurrentPage(Math.max(1, currentPage - 1))
              handleSearch(new Event('submit'))
            }}
            disabled={currentPage === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-slate-400">
            Page {currentPage}
          </span>
          <button
            onClick={() => {
              setCurrentPage(currentPage + 1)
              handleSearch(new Event('submit'))
            }}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Holders

