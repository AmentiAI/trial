import React, { useState } from 'react'
import { GitCompare, Plus, X, TrendingUp, Droplet, BarChart } from 'lucide-react'
import alkaneApi from '../utils/api'
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'

const PoolComparison = () => {
  const [selectedPools, setSelectedPools] = useState([])
  const [poolInput, setPoolInput] = useState('')
  const [allPools, setAllPools] = useState([])
  const [loading, setLoading] = useState(false)

  const loadPoolData = async (poolId) => {
    try {
      const pools = await alkaneApi.getPools(100, 1)
      if (pools && pools.poolsArray) {
        const pool = pools.poolsArray.find(p => p.pool === poolId)
        if (pool) {
          setSelectedPools(prev => [...prev, pool])
        }
      }
    } catch (error) {
      console.error('Failed to load pool:', error)
    }
  }

  const addPool = async () => {
    if (!poolInput || selectedPools.some(p => p.pool === poolInput)) return
    
    setLoading(true)
    await loadPoolData(poolInput)
    setPoolInput('')
    setLoading(false)
  }

  const removePool = (poolId) => {
    setSelectedPools(prev => prev.filter(p => p.pool !== poolId))
  }

  const formatReserve = (reserve) => {
    const num = parseFloat(reserve)
    if (num > 1e12) return (num / 1e12).toFixed(2) + 'T'
    if (num > 1e9) return (num / 1e9).toFixed(2) + 'B'
    if (num > 1e6) return (num / 1e6).toFixed(2) + 'M'
    return num.toLocaleString()
  }

  const comparisonData = selectedPools.map(pool => ({
    name: pool.pool.substring(0, 12) + '...',
    baseReserve: parseFloat(pool.base_reserve) / 1e9,
    quoteReserve: parseFloat(pool.quote_reserve) / 1e9,
    priceRatio: (parseFloat(pool.quote_reserve) / parseFloat(pool.base_reserve)).toFixed(2)
  }))

  const radarData = selectedPools.map(pool => {
    const baseReserve = parseFloat(pool.base_reserve) / 1e12
    const quoteReserve = parseFloat(pool.quote_reserve) / 1e12
    return {
      pool: pool.pool.substring(0, 10),
      base: Math.min(baseReserve, 100),
      quote: Math.min(quoteReserve, 100),
      ratio: Math.min((quoteReserve / baseReserve) * 10, 100)
    }
  })

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Pool Comparison Tool
        </h1>
        <p className="text-slate-400 mt-2">Compare multiple pools side by side</p>
      </div>

      {/* Add Pool */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <Plus className="w-6 h-6 text-primary-400" />
          <span>Add Pool to Compare</span>
        </h3>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Enter pool ID (e.g., 2:68441)"
            value={poolInput}
            onChange={(e) => setPoolInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addPool()}
            className="input-field flex-1"
          />
          <button onClick={addPool} disabled={loading} className="btn-primary">
            {loading ? 'Adding...' : 'Add Pool'}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setPoolInput('2:68441')} className="text-xs px-3 py-1 bg-slate-700 rounded-full hover:bg-slate-600">2:68441</button>
          <button onClick={() => setPoolInput('2:53014')} className="text-xs px-3 py-1 bg-slate-700 rounded-full hover:bg-slate-600">2:53014</button>
          <button onClick={() => setPoolInput('2:62028')} className="text-xs px-3 py-1 bg-slate-700 rounded-full hover:bg-slate-600">2:62028</button>
        </div>
      </div>

      {/* Selected Pools */}
      {selectedPools.length > 0 && (
        <>
          {/* Pool Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {selectedPools.map((pool, index) => (
              <div key={index} className="card border-primary-500/30">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{pool.pool}</h3>
                    <p className="text-sm text-slate-400">{pool.base} / {pool.quote}</p>
                  </div>
                  <button
                    onClick={() => removePool(pool.pool)}
                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-sm">Base Reserve</span>
                    <span className="font-bold text-sm">{formatReserve(pool.base_reserve)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-sm">Quote Reserve</span>
                    <span className="font-bold text-sm">{formatReserve(pool.quote_reserve)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-sm">Price Ratio</span>
                    <span className="font-bold text-primary-400 text-sm">
                      {((parseFloat(pool.quote_reserve) / parseFloat(pool.base_reserve))).toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart Comparison */}
            <div className="card">
              <h3 className="text-xl font-bold mb-4">Reserve Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="baseReserve" fill="#0ea5e9" name="Base (B)" />
                  <Bar dataKey="quoteReserve" fill="#10b981" name="Quote (B)" />
                </ReBarChart>
              </ResponsiveContainer>
            </div>

            {/* Comparison Table */}
            <div className="card">
              <h3 className="text-xl font-bold mb-4">Side-by-Side Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 text-slate-400">Metric</th>
                      {selectedPools.map((pool, i) => (
                        <th key={i} className="text-right py-2 text-slate-400">Pool {i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">Pool ID</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2 font-mono text-xs">{pool.pool}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">Base Token</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2">{pool.base}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">Quote Token</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2">{pool.quote}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">Base Reserve</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2 font-bold">{formatReserve(pool.base_reserve)}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">Quote Reserve</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2 font-bold">{formatReserve(pool.quote_reserve)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-400">Price Ratio</td>
                      {selectedPools.map((pool, i) => (
                        <td key={i} className="text-right py-2 font-bold text-primary-400">
                          {(parseFloat(pool.quote_reserve) / parseFloat(pool.base_reserve)).toFixed(4)}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {selectedPools.length === 0 && (
        <div className="card text-center py-12">
          <GitCompare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">No pools selected for comparison</p>
          <p className="text-sm text-slate-500">Add pools above to compare them side by side</p>
        </div>
      )}
    </div>
  )
}

export default PoolComparison

