import React, { useState, useEffect } from 'react'
import { Trophy, Medal, Award, TrendingUp, Droplet, Activity } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'

const Leaderboard = () => {
  const [pools, setPools] = useState([])
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)

  const loadLeaderboardData = async () => {
    try {
      setLoading(true)
      const [poolsData, tradesData] = await Promise.all([
        alkaneApi.getPools(100, 1),
        alkaneApi.getTrades('2:68441', 'base', 50, 1)
      ])
      
      if (poolsData && poolsData.poolsArray) {
        setPools(poolsData.poolsArray)
      }
      
      if (tradesData && tradesData.trades) {
        setTrades(tradesData.trades)
      }
    } catch (error) {
      console.error('Failed to load leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  useAutoRefresh(loadLeaderboardData, 5000)

  // Rankings
  const topByBaseReserve = [...pools].sort((a, b) => 
    parseFloat(b.base_reserve) - parseFloat(a.base_reserve)
  ).slice(0, 10)

  const topByQuoteReserve = [...pools].sort((a, b) => 
    parseFloat(b.quote_reserve) - parseFloat(a.quote_reserve)
  ).slice(0, 10)

  const topByTotalReserve = [...pools].sort((a, b) => 
    (parseFloat(b.base_reserve) + parseFloat(b.quote_reserve)) - 
    (parseFloat(a.base_reserve) + parseFloat(a.quote_reserve))
  ).slice(0, 10)

  const getMedalColor = (rank) => {
    if (rank === 0) return 'from-yellow-400 to-yellow-600'
    if (rank === 1) return 'from-slate-300 to-slate-500'
    if (rank === 2) return 'from-orange-400 to-orange-600'
    return 'from-slate-600 to-slate-700'
  }

  const getMedalIcon = (rank) => {
    if (rank === 0) return '🥇'
    if (rank === 1) return '🥈'
    if (rank === 2) return '🥉'
    return `#${rank + 1}`
  }

  const formatReserve = (reserve) => {
    const num = parseFloat(reserve)
    if (num > 1e12) return (num / 1e12).toFixed(2) + 'T'
    if (num > 1e9) return (num / 1e9).toFixed(2) + 'B'
    if (num > 1e6) return (num / 1e6).toFixed(2) + 'M'
    return num.toLocaleString()
  }

  const LeaderboardCard = ({ title, data, metric, icon: Icon }) => (
    <div className="card">
      <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
        <Icon className="w-6 h-6 text-primary-400" />
        <span>{title}</span>
      </h3>
      <div className="space-y-2">
        {data.map((pool, index) => {
          const value = metric === 'total' 
            ? formatReserve((parseFloat(pool.base_reserve) + parseFloat(pool.quote_reserve)).toString())
            : metric === 'base'
            ? formatReserve(pool.base_reserve)
            : formatReserve(pool.quote_reserve)

          return (
            <div key={index} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg hover:bg-slate-900/70 transition-all group">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${getMedalColor(index)} rounded-full flex items-center justify-center text-lg font-bold`}>
                  {getMedalIcon(index)}
                </div>
                <div>
                  <p className="font-bold text-sm">{pool.pool}</p>
                  <p className="text-xs text-slate-400">{pool.base} / {pool.quote}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary-400">{value}</p>
                <p className="text-xs text-slate-400">{metric === 'total' ? 'Total' : metric === 'base' ? 'Base' : 'Quote'}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Leaderboard
        </h1>
        <p className="text-slate-400 mt-2">Top performing pools and traders</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">🥇 Top Pool</p>
              <p className="text-xl font-bold mt-2">
                {topByTotalReserve[0]?.pool.substring(0, 15)}...
              </p>
              <p className="text-primary-400 text-sm mt-1">
                {formatReserve((parseFloat(topByTotalReserve[0]?.base_reserve || 0) + parseFloat(topByTotalReserve[0]?.quote_reserve || 0)).toString())}
              </p>
            </div>
            <Trophy className="w-12 h-12 text-yellow-400 opacity-50" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Pools</p>
              <p className="text-3xl font-bold mt-2">{pools.length}</p>
            </div>
            <Droplet className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Recent Trades</p>
              <p className="text-3xl font-bold mt-2">{trades.length}</p>
            </div>
            <Activity className="w-12 h-12 text-primary-400 opacity-50" />
          </div>
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeaderboardCard
          title="Top by Base Reserve"
          data={topByBaseReserve}
          metric="base"
          icon={Droplet}
        />
        <LeaderboardCard
          title="Top by Quote Reserve"
          data={topByQuoteReserve}
          metric="quote"
          icon={TrendingUp}
        />
      </div>

      {/* Combined Leaderboard */}
      <LeaderboardCard
        title="Top by Total Liquidity"
        data={topByTotalReserve}
        metric="total"
        icon={Trophy}
      />
    </div>
  )
}

export default Leaderboard

