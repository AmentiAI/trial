import React, { useState, useEffect } from 'react'
import { TrendingUp, Users, Droplet, Activity, ArrowUp, ArrowDown, RefreshCw, Zap } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'

const Dashboard = () => {
  const [pools, setPools] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiStatus, setApiStatus] = useState('checking')
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [stats, setStats] = useState({
    totalPools: 0,
    totalVolume: 0,
    activeTrades: 0,
  })

  const checkApiStatus = async () => {
    try {
      await alkaneApi.ping()
      setApiStatus('online')
    } catch (error) {
      setApiStatus('offline')
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const poolsData = await alkaneApi.getPools(10, 1)
      
      if (poolsData && poolsData.poolsArray) {
        setPools(poolsData.poolsArray)
        setStats({
          totalPools: poolsData.total || poolsData.poolsArray.length,
          totalVolume: 0, // Not provided by API
          activeTrades: 0, // Not provided by API
        })
        setLastUpdate(new Date())
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Auto-refresh every 5 seconds
  useAutoRefresh(() => {
    loadDashboardData()
    checkApiStatus()
  }, 5000)

  const StatCard = ({ title, value, icon: Icon }) => (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className="bg-primary-500/20 p-4 rounded-lg">
          <Icon className="w-8 h-8 text-primary-400" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-slate-400 mt-2">Real-time Alkanes network analytics</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
              <span className="text-sm text-slate-400">
                Auto-refresh: 5s
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${apiStatus === 'online' ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></div>
              <span className="text-sm text-slate-400">
                {apiStatus === 'online' ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
          <button
            onClick={loadDashboardData}
            className="btn-secondary flex items-center space-x-2"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Manual</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Pools"
          value={stats.totalPools}
          icon={Droplet}
        />
        <StatCard
          title="Loaded Pools"
          value={pools.length}
          icon={Droplet}
        />
        <StatCard
          title="Live Status"
          value={pools.filter(p => p.source === 'live').length + ' Live'}
          icon={Activity}
        />
        <StatCard
          title="Unique Tokens"
          value={new Set([...pools.map(p => p.base), ...pools.map(p => p.quote)]).size}
          icon={TrendingUp}
        />
      </div>

      {/* Top Pools */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Top Pools</h2>
          <span className="text-sm text-slate-400">Last updated: {lastUpdate.toLocaleTimeString()}</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
        ) : pools.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Pool</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Base Reserve</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Quote Reserve</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Price</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {pools.map((pool, index) => {
                  // Format large numbers
                  const formatReserve = (reserve) => {
                    const num = BigInt(reserve)
                    if (num > 1000000000000n) return (Number(num / 1000000000n) / 1000).toFixed(2) + 'T'
                    if (num > 1000000000n) return (Number(num / 1000000n) / 1000).toFixed(2) + 'B'
                    if (num > 1000000n) return (Number(num / 1000n) / 1000).toFixed(2) + 'M'
                    return num.toString()
                  }
                  
                  return (
                    <tr key={index} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold">#{index + 1}</span>
                          </div>
                          <div>
                            <div className="font-medium">{pool.pool}</div>
                            <div className="text-sm text-slate-400">{pool.base} / {pool.quote}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium">{formatReserve(pool.base_reserve)}</div>
                        <div className="text-xs text-slate-400">Base Reserve</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium">{formatReserve(pool.quote_reserve)}</div>
                        <div className="text-xs text-slate-400">Quote Reserve</div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-primary-400 font-medium">
                          {((BigInt(pool.quote_reserve) * 1000n) / BigInt(pool.base_reserve)).toString()}
                        </span>
                        <div className="text-xs text-slate-400">Price Ratio</div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                          {pool.source}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <Droplet className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No pools data available</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card hover:border-primary-500/50 transition-all cursor-pointer group">
          <Droplet className="w-12 h-12 text-primary-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold mb-2">Explore Pools</h3>
          <p className="text-slate-400">Browse and analyze all available liquidity pools</p>
        </div>
        <div className="card hover:border-primary-500/50 transition-all cursor-pointer group">
          <TrendingUp className="w-12 h-12 text-primary-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold mb-2">Start Trading</h3>
          <p className="text-slate-400">View charts and execute trades with real-time data</p>
        </div>
        <div className="card hover:border-primary-500/50 transition-all cursor-pointer group">
          <Users className="w-12 h-12 text-primary-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold mb-2">View Holders</h3>
          <p className="text-slate-400">See top holders and distribution analytics</p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

