import React, { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Database, TrendingUp, Users, Droplet, Activity, RefreshCw, Zap } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'

const Analytics = () => {
  const [loading, setLoading] = useState(true)
  const [poolsData, setPoolsData] = useState([])
  const [tradesData, setTradesData] = useState([])
  const [totalPools, setTotalPools] = useState(0)
  const [totalTrades, setTotalTrades] = useState(0)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      
      // Get real pools data
      const poolsResponse = await alkaneApi.getPools(100, 1)
      
      if (poolsResponse && poolsResponse.poolsArray) {
        setPoolsData(poolsResponse.poolsArray)
        setTotalPools(poolsResponse.total || poolsResponse.poolsArray.length)
      }

      // Get real trades data from a popular pool
      const tradesResponse = await alkaneApi.getTrades('2:68441', 'base', 50, 1, 'ts', 'desc')
      
      if (tradesResponse && tradesResponse.trades) {
        setTradesData(tradesResponse.trades)
        setTotalTrades(tradesResponse.total || tradesResponse.trades.length)
      }
      
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  // Auto-refresh every 5 seconds
  useAutoRefresh(loadAnalytics, 5000)

  // Calculate real distribution from pools
  const calculateTokenDistribution = () => {
    const tokenCounts = {}
    poolsData.forEach(pool => {
      tokenCounts[pool.base] = (tokenCounts[pool.base] || 0) + 1
      tokenCounts[pool.quote] = (tokenCounts[pool.quote] || 0) + 1
    })
    
    const sorted = Object.entries(tokenCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
    
    return sorted.map(([token, count]) => ({
      name: token,
      value: count,
      color: ['#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899'][sorted.findIndex(([t]) => t === token)]
    }))
  }

  const pieData = poolsData.length > 0 ? calculateTokenDistribution() : []

  // Top pools by reserve size
  const topPoolsData = poolsData.slice(0, 10).map((pool) => {
    const baseReserve = parseFloat(pool.base_reserve) / 1e9
    const quoteReserve = parseFloat(pool.quote_reserve) / 1e9
    
    return {
      name: pool.pool.substring(0, 10) + '...',
      baseReserve: baseReserve,
      quoteReserve: quoteReserve,
      total: baseReserve + quoteReserve
    }
  })

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899']

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            Analytics Dashboard
          </h1>
          <p className="text-slate-400 mt-2">
            <Zap className="w-3 h-3 inline mr-1 text-yellow-400 animate-pulse" />
            Auto-updating every 5s • Last: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <button onClick={loadAnalytics} className="btn-primary flex items-center space-x-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Manual</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Pools</p>
              <p className="text-3xl font-bold mt-2">{totalPools}</p>
              <p className="text-primary-400 text-sm mt-2">Live on network</p>
            </div>
            <Droplet className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Loaded Pools</p>
              <p className="text-3xl font-bold mt-2">{poolsData.length}</p>
              <p className="text-primary-400 text-sm mt-2">In current view</p>
            </div>
            <Database className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Trades</p>
              <p className="text-3xl font-bold mt-2">{totalTrades.toLocaleString()}</p>
              <p className="text-primary-400 text-sm mt-2">DIESEL pool</p>
            </div>
            <Activity className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Recent Trades</p>
              <p className="text-3xl font-bold mt-2">{tradesData.length}</p>
              <p className="text-primary-400 text-sm mt-2">Last loaded</p>
            </div>
            <TrendingUp className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Tokens by Pool Count */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Top Tokens by Pool Count</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [value, 'Pools']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <RefreshCw className="w-12 h-12 text-slate-600 animate-spin" />
            </div>
          )}
        </div>

        {/* Recent Trades Timeline */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Recent Trades (DIESEL Pool)</h2>
          {tradesData.length > 0 ? (
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {tradesData.slice(0, 10).map((trade, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className={`w-2 h-2 rounded-full ${trade.side === 'buy' ? 'bg-green-400' : 'bg-red-400'}`}></span>
                    <div>
                      <p className="text-sm font-medium">
                        {trade.side === 'buy' ? '🟢 Buy' : '🔴 Sell'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(trade.timestamp * 1000).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{trade.amount.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">Amount</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <RefreshCw className="w-12 h-12 text-slate-600 animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pools by Reserve Size */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Top Pools by Total Reserves</h2>
          {topPoolsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topPoolsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" angle={-45} textAnchor="end" height={100} />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [value.toFixed(2) + 'B', '']}
                />
                <Legend />
                <Bar dataKey="baseReserve" stackId="a" fill="#0ea5e9" name="Base Reserve (B)" />
                <Bar dataKey="quoteReserve" stackId="a" fill="#10b981" name="Quote Reserve (B)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <RefreshCw className="w-12 h-12 text-slate-600 animate-spin" />
            </div>
          )}
        </div>

        {/* Pool Count by Source */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Pool Statistics</h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400">Live Pools</span>
                <span className="text-2xl font-bold text-green-400">
                  {poolsData.filter(p => p.source === 'live').length}
                </span>
              </div>
              <div className="bg-slate-900 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-green-400 h-full"
                  style={{ width: `${(poolsData.filter(p => p.source === 'live').length / poolsData.length * 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400">Unique Base Tokens</span>
                <span className="text-2xl font-bold text-primary-400">
                  {new Set(poolsData.map(p => p.base)).size}
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400">Unique Quote Tokens</span>
                <span className="text-2xl font-bold text-primary-400">
                  {new Set(poolsData.map(p => p.quote)).size}
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400">Total Unique Tokens</span>
                <span className="text-2xl font-bold text-yellow-400">
                  {new Set([...poolsData.map(p => p.base), ...poolsData.map(p => p.quote)]).size}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Token Overview */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <Database className="w-6 h-6 text-primary-400" />
          <span>Network Overview</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-slate-900/50 rounded-lg">
            <p className="text-slate-400 mb-2">Total Pools</p>
            <div className="flex items-end space-x-2">
              <p className="text-4xl font-bold text-primary-400">{totalPools}</p>
              <p className="text-primary-400 mb-2">Live</p>
            </div>
            <div className="mt-4 bg-slate-800 rounded-full h-2">
              <div className="bg-primary-400 h-2 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className="p-6 bg-slate-900/50 rounded-lg">
            <p className="text-slate-400 mb-2">All Trades (DIESEL)</p>
            <div className="flex items-end space-x-2">
              <p className="text-4xl font-bold text-green-400">{totalTrades.toLocaleString()}</p>
              <p className="text-green-400 mb-2">Total</p>
            </div>
            <div className="mt-4 bg-slate-800 rounded-full h-2">
              <div className="bg-green-400 h-2 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className="p-6 bg-slate-900/50 rounded-lg">
            <p className="text-slate-400 mb-2">Unique Tokens</p>
            <div className="flex items-end space-x-2">
              <p className="text-4xl font-bold text-yellow-400">
                {new Set([...poolsData.map(p => p.base), ...poolsData.map(p => p.quote)]).size}
              </p>
              <p className="text-yellow-400 mb-2">Active</p>
            </div>
            <div className="mt-4 bg-slate-800 rounded-full h-2">
              <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics

