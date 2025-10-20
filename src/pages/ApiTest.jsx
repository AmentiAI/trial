import React, { useState } from 'react'
import { Play, Code } from 'lucide-react'
import alkaneApi from '../utils/api'

const ApiTest = () => {
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const testEndpoints = [
    {
      name: 'Get Pools',
      fn: () => alkaneApi.getPools(10, 1),
      desc: 'Fetch first 10 pools'
    },
    {
      name: 'Get Candles',
      fn: () => alkaneApi.getCandles('2:68441', 'h1', 'base', 10, 1),
      desc: 'Get 1h candles for pool 2:68441'
    },
    {
      name: 'Get Trades',
      fn: () => alkaneApi.getTrades('2:68441', 'base', 10, 1),
      desc: 'Get recent trades for pool 2:68441'
    },
    {
      name: 'Get Address Balances',
      fn: () => alkaneApi.getAddressBalances('bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8'),
      desc: 'Check balances for example address'
    },
    {
      name: 'Get Holders',
      fn: () => alkaneApi.getHolders('2:68441', 10, 1),
      desc: 'Get top 10 holders'
    },
    {
      name: 'Ping API',
      fn: () => alkaneApi.ping(),
      desc: 'Test API connectivity'
    }
  ]

  const runTest = async (test) => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const result = await test.fn()
      setResponse({
        name: test.name,
        data: result,
        success: true
      })
    } catch (err) {
      setError({
        name: test.name,
        message: err.message,
        error: err
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          API Debug & Test
        </h1>
        <p className="text-slate-400 mt-2">Test Alkanode API endpoints and see real responses</p>
      </div>

      {/* Test Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testEndpoints.map((test, index) => (
          <button
            key={index}
            onClick={() => runTest(test)}
            disabled={loading}
            className="card hover:border-primary-500/50 transition-all text-left group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-lg group-hover:text-primary-400 transition-colors">
                {test.name}
              </h3>
              <Play className="w-5 h-5 text-primary-400" />
            </div>
            <p className="text-sm text-slate-400">{test.desc}</p>
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Calling API...</p>
        </div>
      )}

      {/* Success Response */}
      {response && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center space-x-2">
              <Code className="w-6 h-6 text-green-400" />
              <span>{response.name} - Response</span>
            </h2>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
              Success
            </span>
          </div>
          
          <div className="bg-slate-950 rounded-lg p-4 overflow-auto max-h-96">
            <pre className="text-sm text-slate-300">
              {JSON.stringify(response.data, null, 2)}
            </pre>
          </div>

          {/* Data Analysis */}
          <div className="mt-4 p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
            <p className="text-sm font-medium mb-2">Data Structure:</p>
            <ul className="text-sm text-slate-300 space-y-1">
              <li>• Type: {Array.isArray(response.data) ? 'Array' : typeof response.data}</li>
              {Array.isArray(response.data) && (
                <li>• Length: {response.data.length} items</li>
              )}
              {typeof response.data === 'object' && !Array.isArray(response.data) && response.data !== null && (
                <li>• Keys: {Object.keys(response.data).join(', ')}</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Error Response */}
      {error && (
        <div className="card border-red-500/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center space-x-2">
              <Code className="w-6 h-6 text-red-400" />
              <span>{error.name} - Error</span>
            </h2>
            <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
              Failed
            </span>
          </div>
          
          <div className="bg-slate-950 rounded-lg p-4">
            <pre className="text-sm text-red-300">
              {error.message}
            </pre>
          </div>

          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-slate-300">
              <strong>Possible causes:</strong>
            </p>
            <ul className="text-sm text-slate-300 space-y-1 mt-2">
              <li>• API endpoint may be down or unreachable</li>
              <li>• Network connectivity issues</li>
              <li>• Invalid parameters or request format</li>
              <li>• CORS restrictions</li>
            </ul>
          </div>
        </div>
      )}

      {/* API Info */}
      <div className="card bg-slate-800/30">
        <h3 className="text-lg font-bold mb-4">API Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Endpoint:</span>
            <span className="font-mono">https://api.alkanode.com/rpc</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Protocol:</span>
            <span>JSON-RPC 2.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Endpoints:</span>
            <span>12 methods</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApiTest

