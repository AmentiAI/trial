import React, { useState, useEffect } from 'react'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Activity, DollarSign, BarChart3, RefreshCw, Zap } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'

const TradingView = () => {
  const [pool, setPool] = useState('2:68441')
  const [timeframe, setTimeframe] = useState('h1')
  const [candles, setCandles] = useState([])
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [stats, setStats] = useState({
    currentPrice: 0,
    change24h: 0,
    high24h: 0,
    low24h: 0,
    volume24h: 0,
  })

  const loadTradingData = async () => {
    try {
      setLoading(true)
      const [candlesData, tradesData] = await Promise.all([
        alkaneApi.getCandles(pool, timeframe, 'base', 50, 1),
        alkaneApi.getTrades(pool, 'base', 20, 1, 'ts', 'desc')
      ])

      // Handle real candles data
      if (candlesData && candlesData.candles && Array.isArray(candlesData.candles)) {
        const realCandles = candlesData.candles.map((candle) => ({
          time: candle.ts * 1000, // Convert to milliseconds
          price: candle.close,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          volume: candle.volume,
        }))
        
        setCandles(realCandles)

        // Calculate stats from real candles
        if (realCandles.length > 0) {
          const latest = realCandles[realCandles.length - 1]
          const previous = realCandles[0]
          
          setStats({
            currentPrice: latest.price,
            change24h: previous.price !== 0 
              ? ((latest.price - previous.price) / previous.price) * 100 
              : 0,
            high24h: Math.max(...realCandles.map(c => c.high)),
            low24h: Math.min(...realCandles.map(c => c.low)),
            volume24h: realCandles.reduce((acc, c) => acc + c.volume, 0),
          })
        }
      } else {
        // No candles available from API
        setCandles([])
      }

      // Handle real trades data
      if (tradesData && tradesData.trades) {
        setTrades(tradesData.trades)
      }
      
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to load trading data:', error)
      // Show error - no fallback
      setCandles([])
      setTrades([])
    } finally {
      setLoading(false)
    }
  }

  // Auto-refresh every 5 seconds
  useAutoRefresh(loadTradingData, 5000)

  const timeframes = [
    { label: '5M', value: 'm5' },
    { label: '15M', value: 'm15' },
    { label: '1H', value: 'h1' },
    { label: '4H', value: 'h4' },
    { label: '1D', value: 'd1' },
  ]

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            Trading View
          </h1>
          <p className="text-slate-400 mt-2">
            <Zap className="w-3 h-3 inline mr-1 text-yellow-400 animate-pulse" />
            Auto-updating every 5s • Last: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <button onClick={loadTradingData} className="btn-primary flex items-center space-x-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Manual</span>
        </button>
      </div>

      {/* Pool Selector */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Pool / Alkane ID
            </label>
            <input
              type="text"
              value={pool}
              onChange={(e) => setPool(e.target.value)}
              placeholder="e.g., 2:68441"
              className="input-field w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Timeframe
            </label>
            <div className="flex space-x-2">
              {timeframes.map((tf) => (
                <button
                  key={tf.value}
                  onClick={() => setTimeframe(tf.value)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    timeframe === tf.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card">
          <p className="text-sm text-slate-400 mb-1">Price</p>
          <p className="text-2xl font-bold">${stats.currentPrice.toFixed(2)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400 mb-1">24h Change</p>
          <p className={`text-2xl font-bold ${stats.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {stats.change24h >= 0 ? '+' : ''}{stats.change24h.toFixed(2)}%
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400 mb-1">24h High</p>
          <p className="text-2xl font-bold">${stats.high24h.toFixed(2)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400 mb-1">24h Low</p>
          <p className="text-2xl font-bold">${stats.low24h.toFixed(2)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400 mb-1">24h Volume</p>
          <p className="text-2xl font-bold">${(stats.volume24h / 1000).toFixed(1)}K</p>
        </div>
      </div>

      {/* Price Chart */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <TrendingUp className="w-6 h-6 text-primary-400" />
          <span>Price Chart</span>
        </h2>
        {loading ? (
          <div className="flex items-center justify-center h-[400px]">
            <RefreshCw className="w-12 h-12 text-primary-500 animate-spin" />
          </div>
        ) : candles.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={candles}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="time" 
                stroke="#94a3b8"
                tickFormatter={(time) => new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => ['$' + value.toFixed(2), 'Price']}
                labelFormatter={(time) => new Date(time).toLocaleString()}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#0ea5e9"
                strokeWidth={2}
                fill="url(#colorPrice)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px] text-center">
            <Activity className="w-16 h-16 text-slate-600 mb-4" />
            <p className="text-slate-400 mb-2">No candle data available</p>
            <p className="text-sm text-slate-500">
              The API returned no candles for pool: {pool}
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Try a different pool or timeframe
            </p>
          </div>
        )}
      </div>

      {/* Volume Chart */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-primary-400" />
          <span>Volume</span>
        </h2>
        {loading ? (
          <div className="flex items-center justify-center h-[200px]">
            <RefreshCw className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
        ) : candles.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={candles}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="time" 
                stroke="#94a3b8"
                tickFormatter={(time) => new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => [value.toFixed(0), 'Volume']}
              />
              <Area
                type="monotone"
                dataKey="volume"
                stroke="#10b981"
                strokeWidth={2}
                fill="#10b98120"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-[200px]">
            <BarChart3 className="w-12 h-12 text-slate-600 mb-3" />
            <p className="text-sm text-slate-400">No volume data available</p>
          </div>
        )}
      </div>

      {/* Recent Trades */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <Activity className="w-6 h-6 text-primary-400" />
          <span>Recent Trades</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Time</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Type</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Amount</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Base Flow</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Quote Flow</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Address</th>
              </tr>
            </thead>
            <tbody>
              {trades.length > 0 ? (
                trades.slice(0, 15).map((trade, index) => {
                  const isBuy = trade.side === 'buy'
                  const formatNumber = (num) => {
                    const n = Math.abs(parseFloat(num))
                    if (n > 1000000000) return (n / 1000000000).toFixed(2) + 'B'
                    if (n > 1000000) return (n / 1000000).toFixed(2) + 'M'
                    if (n > 1000) return (n / 1000).toFixed(2) + 'K'
                    return n.toFixed(2)
                  }
                  
                  return (
                    <tr key={index} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 text-sm text-slate-400">
                        {new Date(trade.timestamp * 1000).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          isBuy ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}>
                          {isBuy ? 'Buy' : 'Sell'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium">{trade.amount.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={trade.base_inflow.startsWith('-') ? 'text-red-400' : 'text-green-400'}>
                          {formatNumber(trade.base_inflow)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={trade.quote_inflow.startsWith('-') ? 'text-red-400' : 'text-green-400'}>
                          {formatNumber(trade.quote_inflow)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs text-slate-400">
                          {trade.address.substring(0, 10)}...{trade.address.substring(trade.address.length - 6)}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    No trades available for this pool
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {trades.length > 0 && (
          <div className="mt-4 text-sm text-slate-400 text-center">
            Showing {trades.length} most recent trades
          </div>
        )}
      </div>
    </div>
  )
}

export default TradingView

