import React, { useState } from 'react'
import { Search, Wallet, Copy, CheckCircle, ExternalLink, Layers } from 'lucide-react'
import alkaneApi from '../utils/api'

const AddressExplorer = () => {
  const [address, setAddress] = useState('')
  const [balances, setBalances] = useState(null)
  const [outpoints, setOutpoints] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('balances')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!address) return

    try {
      setLoading(true)
      const [balancesData, outpointsData] = await Promise.all([
        alkaneApi.getAddressBalances(address, false),
        alkaneApi.getAddressOutpoints(address)
      ])
      
      // Extract balances from response
      if (balancesData && balancesData.balances) {
        setBalances(balancesData.balances)
      } else {
        setBalances({})
      }
      
      // Handle outpoints
      if (outpointsData && outpointsData.outpoints && Array.isArray(outpointsData.outpoints)) {
        setOutpoints(outpointsData.outpoints)
      } else {
        setOutpoints([])
      }
    } catch (error) {
      console.error('Failed to fetch address data:', error)
      setBalances({})
      setOutpoints([])
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const exampleAddress = "bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8"

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Address Explorer
        </h1>
        <p className="text-slate-400 mt-2">Check balances and outpoints for any address</p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <Wallet className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Enter Bitcoin address (bc1...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="input-field w-full pl-10 pr-24"
            />
            <button
              type="button"
              onClick={() => setAddress(exampleAddress)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-primary-400 hover:text-primary-300 transition-colors"
            >
              Use Example
            </button>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center space-x-2">
            <Search className="w-5 h-5" />
            <span>{loading ? 'Searching...' : 'Search Address'}</span>
          </button>
        </form>
      </div>

      {/* Results */}
      {balances && (
        <div className="space-y-6">
          {/* Address Info */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Address</p>
                  <p className="font-mono text-sm break-all">{address}</p>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(address)}
                className="btn-secondary flex items-center space-x-2"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-2 border-b border-slate-700">
            <button
              onClick={() => setActiveTab('balances')}
              className={`px-6 py-3 font-medium transition-all ${
                activeTab === 'balances'
                  ? 'border-b-2 border-primary-500 text-primary-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Balances
            </button>
            <button
              onClick={() => setActiveTab('outpoints')}
              className={`px-6 py-3 font-medium transition-all ${
                activeTab === 'outpoints'
                  ? 'border-b-2 border-primary-500 text-primary-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Outpoints
            </button>
          </div>

          {/* Balances Tab */}
          {activeTab === 'balances' && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                <Layers className="w-6 h-6 text-primary-400" />
                <span>Token Balances</span>
              </h3>
              {balances && typeof balances === 'object' ? (
                <div className="space-y-3">
                  {Object.keys(balances).length > 0 ? (
                    Object.entries(balances).map(([token, balance], index) => {
                      // Format large balance numbers
                      const formatBalance = (bal) => {
                        const num = parseFloat(bal)
                        if (num > 1e12) return (num / 1e12).toFixed(2) + 'T'
                        if (num > 1e9) return (num / 1e9).toFixed(2) + 'B'
                        if (num > 1e6) return (num / 1e6).toFixed(2) + 'M'
                        if (num > 1e3) return (num / 1e3).toFixed(2) + 'K'
                        return num.toLocaleString()
                      }
                      
                      return (
                        <div key={index} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg hover:bg-slate-900/70 transition-colors group">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                              <span className="text-lg font-bold">#{index + 1}</span>
                            </div>
                            <div>
                              <p className="font-bold text-lg">{token}</p>
                              <p className="text-sm text-slate-400">Alkane Token</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary-400">{formatBalance(balance)}</p>
                            <p className="text-xs text-slate-400 mt-1">Raw: {balance}</p>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No balances found for this address</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <p>Loading balances...</p>
                </div>
              )}
              
              {balances && Object.keys(balances).length > 0 && (
                <div className="mt-6 p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                  <p className="text-sm font-medium mb-2">📊 Summary</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Total Tokens:</span>
                      <span className="ml-2 font-bold">{Object.keys(balances).length}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Address Type:</span>
                      <span className="ml-2 font-bold">Bitcoin</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Outpoints Tab */}
          {activeTab === 'outpoints' && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                <ExternalLink className="w-6 h-6 text-primary-400" />
                <span>Outpoints (UTXOs)</span>
              </h3>
              {outpoints && Array.isArray(outpoints) ? (
                <div className="space-y-4">
                  {outpoints.length > 0 ? (
                    <>
                      <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg mb-4">
                        <p className="text-sm font-medium mb-1">📦 Total UTXOs: {outpoints.length}</p>
                        <p className="text-xs text-slate-400">
                          Each UTXO contains one or more token balances
                        </p>
                      </div>
                      {outpoints.map((utxo, index) => {
                        const formatBalance = (bal) => {
                          const num = parseFloat(bal)
                          if (num > 1e12) return (num / 1e12).toFixed(2) + 'T'
                          if (num > 1e9) return (num / 1e9).toFixed(2) + 'B'
                          if (num > 1e6) return (num / 1e6).toFixed(2) + 'M'
                          if (num > 1e3) return (num / 1e3).toFixed(2) + 'K'
                          return num.toLocaleString()
                        }
                        
                        return (
                          <div key={index} className="border border-slate-700 rounded-lg overflow-hidden hover:border-primary-500/50 transition-all">
                            {/* Outpoint Header */}
                            <div className="bg-slate-800/50 p-4 border-b border-slate-700">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                                      <span className="text-sm font-bold">#{index + 1}</span>
                                    </div>
                                    <span className="text-sm font-medium text-slate-400">UTXO {index + 1}</span>
                                  </div>
                                  <code className="text-xs text-slate-300 break-all font-mono">
                                    {utxo.outpoint}
                                  </code>
                                </div>
                                <button
                                  onClick={() => copyToClipboard(utxo.outpoint)}
                                  className="ml-4 text-xs text-primary-400 hover:text-primary-300 flex-shrink-0"
                                >
                                  Copy
                                </button>
                              </div>
                            </div>
                            
                            {/* Token Entries */}
                            <div className="p-4 space-y-2">
                              <p className="text-xs text-slate-400 uppercase tracking-wide mb-3">
                                Token Balances in this UTXO ({utxo.entries?.length || 0} tokens)
                              </p>
                              {utxo.entries && utxo.entries.length > 0 ? (
                                utxo.entries.map((entry, entryIndex) => (
                                  <div
                                    key={entryIndex}
                                    className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg"
                                  >
                                    <div className="flex items-center space-x-3">
                                      <div className="w-6 h-6 bg-primary-500/20 rounded flex items-center justify-center">
                                        <span className="text-xs font-bold text-primary-400">
                                          {entryIndex + 1}
                                        </span>
                                      </div>
                                      <div>
                                        <p className="font-bold text-sm">{entry.alkane}</p>
                                        <p className="text-xs text-slate-400">Alkane Token</p>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-bold text-primary-400">
                                        {formatBalance(entry.amount)}
                                      </p>
                                      <p className="text-xs text-slate-500">{entry.amount}</p>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <p className="text-sm text-slate-400 text-center py-2">
                                  No tokens in this UTXO
                                </p>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </>
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <ExternalLink className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No outpoints found for this address</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <p>Loading outpoints...</p>
                </div>
              )}
              
              {outpoints && outpoints.length > 0 && (
                <div className="mt-4 p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
                  <p className="text-xs font-medium mb-2">💡 About UTXOs</p>
                  <p className="text-xs text-slate-400">
                    UTXOs (Unspent Transaction Outputs) are individual "coins" in your wallet. 
                    Each UTXO can contain multiple token balances. Your total balance is the sum of all UTXOs.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!balances && !loading && (
        <div className="card text-center py-12">
          <Wallet className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">Enter an address to view balances and outpoints</p>
          <p className="text-sm text-slate-500">Try the example address to see it in action</p>
        </div>
      )}
    </div>
  )
}

export default AddressExplorer

