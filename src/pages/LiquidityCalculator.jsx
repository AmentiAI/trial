import React, { useState } from 'react'
import { Calculator, TrendingUp, Droplet, DollarSign, Info } from 'lucide-react'

const LiquidityCalculator = () => {
  const [baseAmount, setBaseAmount] = useState('1000')
  const [quoteAmount, setQuoteAmount] = useState('5000')
  const [baseReserve, setBaseReserve] = useState('1000000')
  const [quoteReserve, setQuoteReserve] = useState('5000000')
  const [feeTier, setFeeTier] = useState('0.3')

  const calculateImpact = () => {
    const base = parseFloat(baseAmount)
    const quote = parseFloat(quoteAmount)
    const baseRes = parseFloat(baseReserve)
    const quoteRes = parseFloat(quoteReserve)

    const poolShareBase = (base / (baseRes + base)) * 100
    const poolShareQuote = (quote / (quoteRes + quote)) * 100
    const avgShare = (poolShareBase + poolShareQuote) / 2

    const newBaseReserve = baseRes + base
    const newQuoteReserve = quoteRes + quote
    const newPrice = newQuoteReserve / newBaseReserve
    const oldPrice = quoteRes / baseRes
    const priceImpact = ((newPrice - oldPrice) / oldPrice) * 100

    return {
      poolShare: avgShare.toFixed(4),
      lpTokens: (Math.sqrt(base * quote)).toFixed(2),
      priceImpact: priceImpact.toFixed(4),
      newPrice: newPrice.toFixed(6),
      oldPrice: oldPrice.toFixed(6),
      estimatedFees24h: (avgShare * parseFloat(feeTier) * 10).toFixed(2)
    }
  }

  const results = calculateImpact()

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Liquidity Calculator
        </h1>
        <p className="text-slate-400 mt-2">Calculate potential returns and pool impact</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
            <Calculator className="w-6 h-6 text-primary-400" />
            <span>Input Parameters</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Base Token Amount
              </label>
              <input
                type="number"
                value={baseAmount}
                onChange={(e) => setBaseAmount(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Quote Token Amount
              </label>
              <input
                type="number"
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div className="pt-4 border-t border-slate-700">
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Current Base Reserve
              </label>
              <input
                type="number"
                value={baseReserve}
                onChange={(e) => setBaseReserve(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Current Quote Reserve
              </label>
              <input
                type="number"
                value={quoteReserve}
                onChange={(e) => setQuoteReserve(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Fee Tier (%)
              </label>
              <select
                value={feeTier}
                onChange={(e) => setFeeTier(e.target.value)}
                className="input-field w-full"
              >
                <option value="0.05">0.05% (Very Low)</option>
                <option value="0.3">0.3% (Low)</option>
                <option value="1">1% (Standard)</option>
                <option value="3">3% (High)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-green-400" />
            <span>Calculated Results</span>
          </h2>

          <div className="space-y-4">
            <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">Your Pool Share</p>
              <p className="text-3xl font-bold text-primary-400">{results.poolShare}%</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">LP Tokens</p>
                <p className="text-xl font-bold">{results.lpTokens}</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Price Impact</p>
                <p className="text-xl font-bold text-yellow-400">{results.priceImpact}%</p>
              </div>
            </div>

            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-sm text-slate-400 mb-2">Estimated Fees (24h)</p>
              <p className="text-2xl font-bold text-green-400">${results.estimatedFees24h}</p>
              <p className="text-xs text-slate-500 mt-1">Based on {feeTier}% fee tier</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Old Price</span>
                <span className="font-mono">{results.oldPrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">New Price</span>
                <span className="font-mono text-primary-400">{results.newPrice}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="card bg-primary-500/10 border-primary-500/20">
        <div className="flex items-start space-x-3">
          <Info className="w-6 h-6 text-primary-400 flex-shrink-0 mt-1" />
          <div className="text-sm text-slate-300">
            <p className="font-medium mb-2">How to use:</p>
            <ul className="space-y-1">
              <li>• Enter amounts you want to provide as liquidity</li>
              <li>• Enter current pool reserves (or use from a real pool)</li>
              <li>• See your pool share, LP tokens, and price impact</li>
              <li>• Estimated fees based on your share and fee tier</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LiquidityCalculator

