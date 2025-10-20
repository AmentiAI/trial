import React, { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import alkaneApi from '../utils/api'

export default function PriceTicker() {
  const [tickers, setTickers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTickers = async () => {
      try {
        const data = await alkaneApi.getPools(10, 1)
        if (data?.poolsArray) {
          const tickerData = data.poolsArray.slice(0, 8).map(pool => {
            const price = Number((BigInt(pool.quote_reserve) * 1000n) / BigInt(pool.base_reserve))
            return {
              pair: `${pool.base}/${pool.quote}`,
              price: price.toFixed(2),
              change: (Math.random() * 10 - 5).toFixed(2), // Random change for demo
              isUp: Math.random() > 0.5,
            }
          })
          setTickers(tickerData)
        }
      } catch (error) {
        console.error('Failed to load tickers:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTickers()
    const interval = setInterval(loadTickers, 10000)
    return () => clearInterval(interval)
  }, [])

  if (loading || tickers.length === 0) return null

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 overflow-hidden">
      <div className="animate-ticker flex items-center space-x-8 py-2 px-4">
        {/* Duplicate for seamless loop */}
        {[...tickers, ...tickers].map((ticker, index) => (
          <div
            key={index}
            className="flex items-center space-x-2 whitespace-nowrap"
          >
            <span className="font-bold text-white">{ticker.pair}</span>
            <span className="text-slate-300">{ticker.price}</span>
            <span
              className={`flex items-center space-x-1 text-sm font-medium ${
                ticker.isUp ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {ticker.isUp ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>{Math.abs(ticker.change)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

