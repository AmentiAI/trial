import React, { useState } from 'react'
import { Key, Search, Code, Database, Info } from 'lucide-react'
import alkaneApi from '../utils/api'

const AlkaneKeys = () => {
  const [alkane, setAlkane] = useState('2:68441')
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(false)
  const [metadata, setMetadata] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!alkane) return

    try {
      setLoading(true)
      const data = await alkaneApi.getKeys(alkane, 50, 1, true)
      
      if (data && data.items) {
        // Convert object to array for easier rendering
        const keysArray = Object.entries(data.items).map(([keyName, keyData]) => ({
          name: keyName,
          ...keyData
        }))
        setKeys(keysArray)
        setMetadata({
          alkane: data.alkane,
          total: data.total,
          hasMore: data.has_more
        })
      }
    } catch (error) {
      console.error('Failed to fetch keys:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Alkane Keys & Metadata
        </h1>
        <p className="text-slate-400 mt-2">Explore internal state and configuration of alkanes</p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Enter alkane ID (e.g., 2:68441)"
              value={alkane}
              onChange={(e) => setAlkane(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center space-x-2">
            <Search className="w-5 h-5" />
            <span>{loading ? 'Loading...' : 'Search'}</span>
          </button>
        </form>
      </div>

      {/* Metadata Summary */}
      {metadata && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Alkane ID</p>
                <p className="text-2xl font-bold mt-1">{metadata.alkane}</p>
              </div>
              <Database className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Keys</p>
                <p className="text-2xl font-bold mt-1">{metadata.total}</p>
              </div>
              <Key className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Has More</p>
                <p className="text-2xl font-bold mt-1">{metadata.hasMore ? 'Yes' : 'No'}</p>
              </div>
              <Info className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
          </div>
        </div>
      )}

      {/* Keys Display */}
      {keys.length > 0 ? (
        <div className="space-y-4">
          {keys.map((key, index) => {
            // Extract special info
            const isNameKey = key.name === '/name'
            const isInitialized = key.name === '/initialized'
            const hasReadableValue = key.value_str && key.value_str.trim().length > 0

            return (
              <div key={index} className={`card hover:border-primary-500/50 transition-all ${isNameKey ? 'border-primary-500/30' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isNameKey ? 'bg-gradient-to-br from-yellow-500 to-orange-600' : 'bg-gradient-to-br from-primary-500 to-primary-600'}`}>
                      <span className="text-sm font-bold text-white">#{index + 1}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg font-mono">{key.name}</h3>
                      {isNameKey && <p className="text-sm text-yellow-400 mt-1">⭐ Alkane Name</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(key.key_hex)}
                    className="text-xs text-slate-400 hover:text-primary-400 transition-colors"
                  >
                    Copy Hex
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Key Hex */}
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-wide">Key (Hex)</label>
                    <div className="bg-slate-950 rounded-lg p-3 mt-1">
                      <code className="text-sm text-primary-400 break-all">{key.key_hex}</code>
                    </div>
                  </div>

                  {/* Value - Readable String */}
                  {hasReadableValue && (
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wide">Value (String)</label>
                      <div className="bg-slate-950 rounded-lg p-3 mt-1">
                        <code className="text-sm text-green-400">{key.value_str}</code>
                      </div>
                    </div>
                  )}

                  {/* Value - u128 */}
                  {key.value_u128 !== null && key.value_u128 !== undefined && (
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wide">Value (u128)</label>
                      <div className="bg-slate-950 rounded-lg p-3 mt-1">
                        <code className="text-sm text-cyan-400">{key.value_u128}</code>
                      </div>
                    </div>
                  )}

                  {/* Value Hex (collapsed) */}
                  <details>
                    <summary className="text-xs text-slate-500 uppercase tracking-wide cursor-pointer hover:text-primary-400">
                      Value (Hex) - Click to expand
                    </summary>
                    <div className="bg-slate-950 rounded-lg p-3 mt-1">
                      <code className="text-xs text-slate-400 break-all">{key.value_hex}</code>
                    </div>
                  </details>

                  {/* Last Transaction */}
                  <div className="pt-3 border-t border-slate-700">
                    <label className="text-xs text-slate-500 uppercase tracking-wide">Last Transaction</label>
                    <div className="flex items-center justify-between mt-1">
                      <code className="text-xs text-slate-400 font-mono break-all">{key.last_txid}</code>
                      <button
                        onClick={() => copyToClipboard(key.last_txid)}
                        className="ml-2 text-xs text-primary-400 hover:text-primary-300 flex-shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : !loading ? (
        <div className="card text-center py-12">
          <Key className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">Enter an alkane ID to view keys</p>
          <p className="text-sm text-slate-500">Try searching for "2:68441"</p>
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Loading alkane keys...</p>
        </div>
      )}

      {/* Info Box */}
      <div className="card bg-primary-500/10 border-primary-500/20">
        <div className="flex items-start space-x-3">
          <Code className="w-6 h-6 text-primary-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-2">About Alkane Keys</h3>
            <p className="text-sm text-slate-300 mb-3">
              Alkane keys represent the internal state and configuration of an alkane smart contract. Each key-value pair stores different aspects of the alkane's behavior and data.
            </p>
            <ul className="text-sm text-slate-300 space-y-1">
              <li>• <strong>/name</strong> - The display name of the alkane</li>
              <li>• <strong>/initialized</strong> - Whether the alkane is initialized</li>
              <li>• <strong>/blockTimestampLast</strong> - Last block timestamp</li>
              <li>• <strong>/claimablefees</strong> - Accumulated fees available to claim</li>
              <li>• <strong>/alkane/0 & /alkane/1</strong> - Token identifiers in the pool</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AlkaneKeys

