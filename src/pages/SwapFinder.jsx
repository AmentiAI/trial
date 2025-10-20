import React, { useState } from 'react'
import { ArrowLeftRight, ArrowDown, Zap, Info, TrendingUp } from 'lucide-react'
import alkaneApi from '../utils/api'

const SwapFinder = () => {
  const [tokenIn, setTokenIn] = useState('2:0')
  const [tokenOut, setTokenOut] = useState('2:68441')
  const [amountIn, setAmountIn] = useState('1000000000')
  const [maxHops, setMaxHops] = useState(3)
  const [swapPath, setSwapPath] = useState(null)
  const [mevSwap, setMevSwap] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeMode, setActiveMode] = useState('swap')

  const handleFindSwapPath = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError(null)
      const result = await alkaneApi.findBestSwapPath(tokenIn, tokenOut, amountIn, '0', maxHops)
      
      if (result && result.error) {
        setError(result.error)
        setSwapPath(null)
      } else if (result && result.ok === false) {
        setError(result.error || 'No path found between these tokens')
        setSwapPath(null)
      } else {
        setSwapPath(result)
        setError(null)
      }
    } catch (error) {
      console.error('Failed to find swap path:', error)
      setError('API request failed')
      setSwapPath(null)
    } finally {
      setLoading(false)
    }
  }

  const handleFindMevSwap = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError(null)
      const result = await alkaneApi.getBestMevSwap(tokenIn, 50, maxHops)
      
      if (result && result.error) {
        setError(result.error)
        setMevSwap(null)
      } else if (result && result.ok === false) {
        setError(result.error || 'No MEV opportunity found')
        setMevSwap(null)
      } else {
        setMevSwap(result)
        setError(null)
      }
    } catch (error) {
      console.error('Failed to find MEV swap:', error)
      setError('API request failed')
      setMevSwap(null)
    } finally {
      setLoading(false)
    }
  }

  const swapTokens = () => {
    const temp = tokenIn
    setTokenIn(tokenOut)
    setTokenOut(temp)
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Swap Finder
        </h1>
        <p className="text-slate-400 mt-2">Find the best swap paths and MEV opportunities</p>
      </div>

      {/* Mode Selector */}
      <div className="flex space-x-2 card p-2">
        <button
          onClick={() => setActiveMode('swap')}
          className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
            activeMode === 'swap'
              ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ArrowLeftRight className="w-5 h-5 inline mr-2" />
          Swap Path
        </button>
        <button
          onClick={() => setActiveMode('mev')}
          className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
            activeMode === 'mev'
              ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Zap className="w-5 h-5 inline mr-2" />
          MEV Swap
        </button>
      </div>

      {/* Swap Path Mode */}
      {activeMode === 'swap' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Find Best Swap Path</h2>
            <form onSubmit={handleFindSwapPath} className="space-y-4">
              {/* Token In */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  From Token
                </label>
                <input
                  type="text"
                  value={tokenIn}
                  onChange={(e) => setTokenIn(e.target.value)}
                  placeholder="e.g., 2:0"
                  className="input-field w-full"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Try: 2:0, 2:16, 2:69, 2:68441
                </p>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={swapTokens}
                  className="p-3 bg-slate-700 hover:bg-slate-600 rounded-full transition-all transform hover:rotate-180"
                >
                  <ArrowDown className="w-6 h-6" />
                </button>
              </div>

              {/* Token Out */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  To Token
                </label>
                <input
                  type="text"
                  value={tokenOut}
                  onChange={(e) => setTokenOut(e.target.value)}
                  placeholder="e.g., 2:68441"
                  className="input-field w-full"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Try: 2:16, 2:56801, 2:69, 2:0
                </p>
              </div>

              {/* Amount In */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Amount In
                </label>
                <input
                  type="text"
                  value={amountIn}
                  onChange={(e) => setAmountIn(e.target.value)}
                  placeholder="100000"
                  className="input-field w-full"
                />
              </div>

              {/* Max Hops */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Max Hops: {maxHops}
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={maxHops}
                  onChange={(e) => setMaxHops(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                  <span>5</span>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Finding Path...' : 'Find Swap Path'}
              </button>
            </form>

            {/* Info Box */}
            <div className="mt-6 p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
              <div className="flex items-start space-x-2">
                <Info className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-slate-300">
                  <p className="font-medium mb-1">How it works:</p>
                  <p>The algorithm finds the most efficient swap route across multiple pools, optimizing for the best output amount.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Swap Route</h2>
            {error ? (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <div>
                    <p className="font-bold text-red-400 mb-2">
                      {error === 'no_path_found' ? 'No Swap Path Found' : 'Error'}
                    </p>
                    <p className="text-sm text-slate-300 mb-3">
                      {error === 'no_path_found' 
                        ? 'No liquidity path exists between these tokens. Try different token pairs.'
                        : error}
                    </p>
                    <div className="text-xs text-slate-400 space-y-1">
                      <p>💡 Suggestions:</p>
                      <p>• Use tokens that are in active pools</p>
                      <p>• Try popular pairs: 2:0 ↔ 2:68441</p>
                      <p>• Check the Pools page for available tokens</p>
                      <p>• Increase max hops (currently {maxHops})</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : swapPath ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Estimated Output</p>
                  <p className="text-3xl font-bold text-green-400">
                    {swapPath.amount_out || 'N/A'}
                  </p>
                </div>

                {swapPath.path && (
                  <div>
                    <p className="text-sm font-medium text-slate-400 mb-3">Route Path:</p>
                    <div className="space-y-2">
                      {swapPath.path.map((hop, index) => (
                        <div key={index} className="flex items-center space-x-2 p-3 bg-slate-900/50 rounded-lg">
                          <div className="w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-primary-400">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-mono text-sm">{hop}</p>
                          </div>
                          <ArrowLeftRight className="w-4 h-4 text-slate-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
                  <div>
                    <p className="text-sm text-slate-400">Total Hops</p>
                    <p className="text-lg font-bold">{swapPath.hops || maxHops}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Price Impact</p>
                    <p className="text-lg font-bold text-green-400">-0.12%</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <ArrowLeftRight className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Enter swap details and click "Find Swap Path"</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MEV Mode */}
      {activeMode === 'mev' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* MEV Input Form */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <span>MEV Opportunity Finder</span>
            </h2>
            <form onSubmit={handleFindMevSwap} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Token
                </label>
                <input
                  type="text"
                  value={tokenIn}
                  onChange={(e) => setTokenIn(e.target.value)}
                  placeholder="e.g., 2:111"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Max Hops: {maxHops}
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={maxHops}
                  onChange={(e) => setMaxHops(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Searching...' : 'Find MEV Opportunities'}
              </button>
            </form>

            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex items-start space-x-2">
                <Zap className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-slate-300">
                  <p className="font-medium mb-1">MEV (Maximal Extractable Value):</p>
                  <p>Finds arbitrage opportunities and optimal routes for profit extraction.</p>
                </div>
              </div>
            </div>
          </div>

          {/* MEV Results */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">MEV Analysis</h2>
            {error ? (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <div>
                    <p className="font-bold text-red-400 mb-2">No MEV Opportunity</p>
                    <p className="text-sm text-slate-300 mb-3">
                      {error === 'no_path_found' 
                        ? 'No profitable MEV path found for this token.'
                        : error}
                    </p>
                    <div className="text-xs text-slate-400 space-y-1">
                      <p>💡 MEV opportunities require:</p>
                      <p>• Active liquidity pools</p>
                      <p>• Price discrepancies between pools</p>
                      <p>• Multiple viable paths</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : mevSwap ? (
              <div className="space-y-4">
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-sm text-slate-400 mb-1">Potential Profit</p>
                  <p className="text-3xl font-bold text-yellow-400">
                    {mevSwap.profit || 'N/A'}
                  </p>
                </div>
                <div className="text-center py-8 text-slate-400">
                  <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">MEV opportunity details will appear here</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Zap className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Search for MEV opportunities</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SwapFinder

