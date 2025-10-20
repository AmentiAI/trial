import React, { useState } from 'react'
import { Wallet, Plus, Trash2, PieChart as PieIcon, TrendingUp, Download } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import alkaneApi from '../utils/api'

const Portfolio = () => {
  const [holdings, setHoldings] = useState([])
  const [tokenInput, setTokenInput] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [priceInput, setPriceInput] = useState('')

  const addHolding = () => {
    if (!tokenInput || !amountInput) return

    const newHolding = {
      id: Date.now(),
      token: tokenInput,
      amount: parseFloat(amountInput),
      buyPrice: parseFloat(priceInput) || 0,
      currentPrice: parseFloat(priceInput) || 0,
      addedAt: new Date()
    }

    setHoldings(prev => [...prev, newHolding])
    setTokenInput('')
    setAmountInput('')
    setPriceInput('')
  }

  const removeHolding = (id) => {
    setHoldings(prev => prev.filter(h => h.id !== id))
  }

  const totalValue = holdings.reduce((acc, h) => acc + (h.amount * h.currentPrice), 0)
  const totalCost = holdings.reduce((acc, h) => acc + (h.amount * h.buyPrice), 0)
  const totalPnL = totalValue - totalCost
  const totalPnLPercent = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0

  const pieData = holdings.map((h, index) => ({
    name: h.token,
    value: h.amount * h.currentPrice,
    color: ['#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6'][index % 6]
  }))

  const exportCSV = () => {
    const csv = [
      ['Token', 'Amount', 'Buy Price', 'Current Price', 'Value', 'P&L', 'Added Date'].join(','),
      ...holdings.map(h => [
        h.token,
        h.amount,
        h.buyPrice,
        h.currentPrice,
        (h.amount * h.currentPrice).toFixed(2),
        ((h.currentPrice - h.buyPrice) * h.amount).toFixed(2),
        h.addedAt.toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `alkanes-portfolio-${Date.now()}.csv`
    a.click()
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            Portfolio Tracker
          </h1>
          <p className="text-slate-400 mt-2">Track your holdings and P&L</p>
        </div>
        {holdings.length > 0 && (
          <button onClick={exportCSV} className="btn-primary flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        )}
      </div>

      {/* Stats */}
      {holdings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <p className="text-slate-400 text-sm">Total Value</p>
            <p className="text-3xl font-bold mt-2">${totalValue.toFixed(2)}</p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm">Total Cost</p>
            <p className="text-3xl font-bold mt-2">${totalCost.toFixed(2)}</p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm">Total P&L</p>
            <p className={`text-3xl font-bold mt-2 ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(2)}
            </p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm">P&L %</p>
            <p className={`text-3xl font-bold mt-2 ${totalPnLPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnLPercent >= 0 ? '+' : ''}{totalPnLPercent.toFixed(2)}%
            </p>
          </div>
        </div>
      )}

      {/* Add Holding */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <Plus className="w-6 h-6 text-primary-400" />
          <span>Add Holding</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Token ID (e.g., 2:68441)"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Amount"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Buy Price"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            className="input-field"
          />
          <button onClick={addHolding} className="btn-primary">
            Add
          </button>
        </div>
      </div>

      {/* Holdings */}
      {holdings.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Holdings Table */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Your Holdings</h3>
            <div className="space-y-2">
              {holdings.map((holding) => {
                const value = holding.amount * holding.currentPrice
                const pnl = (holding.currentPrice - holding.buyPrice) * holding.amount
                const pnlPercent = holding.buyPrice > 0 ? ((holding.currentPrice - holding.buyPrice) / holding.buyPrice) * 100 : 0

                return (
                  <div key={holding.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg group">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-bold">{holding.token}</p>
                        <button
                          onClick={() => removeHolding(holding.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-slate-400">Amount: </span>
                          <span className="font-bold">{holding.amount}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Value: </span>
                          <span className="font-bold">${value.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">P&L: </span>
                          <span className={`font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">P&L %: </span>
                          <span className={`font-bold ${pnlPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Portfolio Distribution */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Portfolio Distribution</h3>
            {pieData.length > 0 && (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: $${value.toFixed(0)}`}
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
                    formatter={(value) => ['$' + value.toFixed(2), 'Value']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
              <div>
                <p className="text-xs text-slate-400">Holdings</p>
                <p className="text-lg font-bold">{holdings.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Avg. P&L</p>
                <p className={`text-lg font-bold ${totalPnLPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {totalPnLPercent >= 0 ? '+' : ''}{totalPnLPercent.toFixed(2)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {holdings.length === 0 && (
        <div className="card text-center py-12">
          <Wallet className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">No holdings in portfolio</p>
          <p className="text-sm text-slate-500">Add your first holding above</p>
        </div>
      )}
    </div>
  )
}

export default Portfolio

