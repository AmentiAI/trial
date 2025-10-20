import React, { useState, useEffect } from 'react'
import { Search, Coins, TrendingUp, Droplet, Info, ExternalLink } from 'lucide-react'
import alkaneApi from '../utils/api'
import { useAutoRefresh } from '../hooks/useAutoRefresh'

const TokenExplorer = () => {
  const [allTokens, setAllTokens] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedToken, setSelectedToken] = useState(null)
  const [tokenStats, setTokenStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadTokens = async () => {
    try {
      setLoading(true)
      const pools = await alkaneApi.getPools(100, 1)
      
      if (pools && pools.poolsArray) {
        // Extract unique tokens from all pools
        const tokenSet = new Map()
        
        pools.poolsArray.forEach(pool => {
          // Base token
          if (!tokenSet.has(pool.base)) {
            tokenSet.set(pool.base, {
              id: pool.base,
              poolCount: 0,
              totalBaseReserve: 0n,
              totalQuoteReserve: 0n,
              pools: []
            })
          }
          const baseToken = tokenSet.get(pool.base)
          baseToken.poolCount++
          baseToken.totalBaseReserve += BigInt(pool.base_reserve)
          baseToken.pools.push(pool.pool)
          
          // Quote token
          if (!tokenSet.has(pool.quote)) {
            tokenSet.set(pool.quote, {
              id: pool.quote,
              poolCount: 0,
              totalBaseReserve: 0n,
              totalQuoteReserve: 0n,
              pools: []
            })
          }
          const quoteToken = tokenSet.get(pool.quote)
          quoteToken.poolCount++
          quoteToken.totalQuoteReserve += BigInt(pool.quote_reserve)
          quoteToken.pools.push(pool.pool)
        })
        
        const tokensArray = Array.from(tokenSet.values())
          .sort((a, b) => b.poolCount - a.poolCount)
        
        setAllTokens(tokensArray)
      }
    } catch (error) {
      console.error('Failed to load tokens:', error)
    } finally {
      setLoading(false)
    }
  }

  useAutoRefresh(loadTokens, 5000)

  const filteredTokens = allTokens.filter(token =>
    token.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectToken = (token) => {
    setSelectedToken(token)
    setTokenStats({
      totalLiquidity: Number(token.totalBaseReserve + token.totalQuoteReserve) / 1e9,
      avgReserve: Number(token.totalBaseReserve / BigInt(token.poolCount)) / 1e9
    })
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Token Explorer
        </h1>
        <p className="text-slate-400 mt-2">Discover and analyze all tokens in the network</p>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search tokens by ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field w-full pl-10"
          />
        </div>
        <p className="text-sm text-slate-400 mt-2">
          Found {filteredTokens.length} tokens
        </p>
      </div>

      {/* Token Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTokens.map((token, index) => {
          const totalReserve = Number(token.totalBaseReserve + token.totalQuoteReserve) / 1e9
          
          return (
            <div
              key={index}
              onClick={() => selectToken(token)}
              className="card hover:border-primary-500/50 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                    <Coins className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{token.id}</h3>
                    <p className="text-sm text-slate-400">{token.poolCount} pools</p>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-primary-400 transition-colors" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total Liquidity</span>
                  <span className="font-bold">{totalReserve.toFixed(2)}B</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Pools</span>
                  <span className="font-bold text-primary-400">{token.poolCount}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Token Details */}
      {selectedToken && (
        <div className="card border-primary-500/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Token: {selectedToken.id}</h2>
            <button onClick={() => setSelectedToken(null)} className="btn-secondary text-sm">
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Pool Count</p>
              <p className="text-3xl font-bold text-primary-400">{selectedToken.poolCount}</p>
            </div>
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Total Liquidity</p>
              <p className="text-3xl font-bold text-green-400">{tokenStats?.totalLiquidity.toFixed(2)}B</p>
            </div>
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Avg Reserve/Pool</p>
              <p className="text-3xl font-bold text-yellow-400">{tokenStats?.avgReserve.toFixed(2)}B</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-3">Pools Containing {selectedToken.id}</h3>
            <div className="space-y-2">
              {selectedToken.pools.map((poolId, i) => (
                <div key={i} className="p-3 bg-slate-900/50 rounded-lg flex items-center justify-between">
                  <span className="font-mono text-sm">{poolId}</span>
                  <span className="text-xs text-slate-400">Pool #{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTokens.length === 0 && (
        <div className="card text-center py-12">
          <Coins className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No tokens found</p>
        </div>
      )}
    </div>
  )
}

export default TokenExplorer

