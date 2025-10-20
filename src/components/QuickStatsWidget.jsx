import React, { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Activity, DollarSign, X, Minimize2, Maximize2 } from 'lucide-react'
import alkaneApi from '../utils/api'

export default function QuickStatsWidget() {
  const [isVisible, setIsVisible] = useState(true)
  const [isMinimized, setIsMinimized] = useState(false)
  const [stats, setStats] = useState({
    totalPools: 0,
    topPrice: 0,
    bottomPrice: 0,
    avgPrice: 0,
  })

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await alkaneApi.getPools(100, 1)
        if (data?.poolsArray) {
          const prices = data.poolsArray.map(pool => 
            Number((BigInt(pool.quote_reserve) * 1000n) / BigInt(pool.base_reserve))
          ).filter(p => p > 0)

          setStats({
            totalPools: data.total || data.poolsArray.length,
            topPrice: Math.max(...prices),
            bottomPrice: Math.min(...prices),
            avgPrice: prices.reduce((a, b) => a + b, 0) / prices.length,
          })
        }
      } catch (error) {
        console.error('Failed to load quick stats:', error)
      }
    }

    loadStats()
    const interval = setInterval(loadStats, 10000) // Update every 10 seconds
    return () => clearInterval(interval)
  }, [])

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 left-4 z-40 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg shadow-lg transition-all animate-slideIn"
      >
        Show Quick Stats
      </button>
    )
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 left-4 z-40 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-lg shadow-xl p-3 animate-slideIn">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-primary-400 animate-pulse" />
          <span className="text-sm font-medium">Quick Stats</span>
          <button
            onClick={() => setIsMinimized(false)}
            className="ml-2 text-slate-400 hover:text-white transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsVisible(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-lg shadow-xl p-4 w-72 animate-slideIn">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-primary-400 animate-pulse" />
          <h3 className="font-bold">Quick Stats</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(true)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsVisible(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Total Pools</span>
          <span className="text-lg font-bold text-primary-400">{stats.totalPools}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400 flex items-center space-x-1">
            <TrendingUp className="w-4 h-4" />
            <span>Top Price</span>
          </span>
          <span className="text-lg font-bold text-green-400">
            {stats.topPrice.toFixed(0)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400 flex items-center space-x-1">
            <TrendingDown className="w-4 h-4" />
            <span>Min Price</span>
          </span>
          <span className="text-lg font-bold text-red-400">
            {stats.bottomPrice.toFixed(0)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400 flex items-center space-x-1">
            <DollarSign className="w-4 h-4" />
            <span>Avg Price</span>
          </span>
          <span className="text-lg font-bold text-blue-400">
            {stats.avgPrice.toFixed(0)}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">
          Updates every 10s
        </p>
      </div>
    </div>
  )
}

