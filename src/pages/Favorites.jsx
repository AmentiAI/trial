import React, { useState, useEffect } from 'react'
import { Heart, Trash2, ExternalLink, TrendingUp, Droplet } from 'lucide-react'
import { backendApi } from '../utils/backend'
import alkaneApi from '../utils/api'

const Favorites = () => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [userAddress, setUserAddress] = useState('')
  const [newPoolId, setNewPoolId] = useState('')
  const [poolsData, setPoolsData] = useState({})

  // Demo user address
  const demoAddress = 'bc1pdemo123'

  useEffect(() => {
    if (userAddress) {
      loadFavorites()
    }
  }, [userAddress])

  useEffect(() => {
    // Load additional pool data for favorites
    favorites.forEach(fav => {
      loadPoolData(fav.pool_id)
    })
  }, [favorites])

  const loadFavorites = async () => {
    try {
      setLoading(true)
      const data = await backendApi.getFavorites(userAddress)
      setFavorites(data)
    } catch (error) {
      console.error('Failed to load favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPoolData = async (poolId) => {
    try {
      // Try to get pool data from API
      const pools = await alkaneApi.getPools(100, 1)
      const poolData = pools.find(p => p.pool === poolId || p.alkane === poolId)
      
      if (poolData) {
        setPoolsData(prev => ({ ...prev, [poolId]: poolData }))
      }
    } catch (error) {
      console.error('Failed to load pool data:', error)
    }
  }

  const handleAddFavorite = async (e) => {
    e.preventDefault()
    if (!newPoolId) return

    try {
      await backendApi.addFavorite(userAddress, newPoolId)
      setNewPoolId('')
      loadFavorites()
    } catch (error) {
      console.error('Failed to add favorite:', error)
      alert('Failed to add favorite. Please try again.')
    }
  }

  const handleRemoveFavorite = async (poolId) => {
    try {
      await backendApi.removeFavorite(userAddress, poolId)
      loadFavorites()
    } catch (error) {
      console.error('Failed to remove favorite:', error)
      alert('Failed to remove favorite. Please try again.')
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Favorite Pools
        </h1>
        <p className="text-slate-400 mt-2">Save and track your favorite liquidity pools</p>
      </div>

      {/* User Address Input */}
      {!userAddress && (
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Enter Your Address</h3>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Enter your Bitcoin address"
              value={userAddress}
              onChange={(e) => setUserAddress(e.target.value)}
              className="input-field flex-1"
            />
            <button
              onClick={() => setUserAddress(demoAddress)}
              className="btn-secondary"
            >
              Use Demo
            </button>
          </div>
        </div>
      )}

      {userAddress && (
        <>
          {/* Add Favorite Form */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Add Pool to Favorites</h3>
            <form onSubmit={handleAddFavorite} className="flex gap-4">
              <input
                type="text"
                placeholder="Enter pool ID (e.g., 2:68441)"
                value={newPoolId}
                onChange={(e) => setNewPoolId(e.target.value)}
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary flex items-center space-x-2">
                <Heart className="w-4 h-4" />
                <span>Add Favorite</span>
              </button>
            </form>
          </div>

          {/* Current User */}
          <div className="card bg-primary-500/10 border-primary-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Logged in as</p>
                <p className="font-mono text-sm mt-1">{userAddress}</p>
              </div>
              <button
                onClick={() => setUserAddress('')}
                className="btn-secondary text-sm"
              >
                Change Address
              </button>
            </div>
          </div>

          {/* Favorites List */}
          {loading ? (
            <div className="card text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-slate-400">Loading favorites...</p>
            </div>
          ) : favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((favorite) => {
                const poolData = poolsData[favorite.pool_id]
                return (
                  <div key={favorite.id} className="card hover:border-primary-500/50 transition-all group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center">
                          <Heart className="w-6 h-6 text-white fill-current" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{favorite.pool_id}</h3>
                          <p className="text-sm text-slate-400">
                            Added {new Date(favorite.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFavorite(favorite.pool_id)}
                        className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-3 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Base Reserve</span>
                        <span className="font-bold">
                          {poolData?.base_reserve 
                            ? (parseFloat(poolData.base_reserve) / 1e9).toFixed(2) + 'B'
                            : 'Loading...'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Quote Reserve</span>
                        <span className="font-bold">
                          {poolData?.quote_reserve 
                            ? (parseFloat(poolData.quote_reserve) / 1e9).toFixed(2) + 'B'
                            : 'Loading...'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Token Pair</span>
                        <span className="font-bold text-green-400">
                          {poolData?.base && poolData?.quote 
                            ? `${poolData.base} / ${poolData.quote}`
                            : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-700 flex gap-2">
                      <button className="flex-1 btn-secondary text-sm flex items-center justify-center space-x-2">
                        <ExternalLink className="w-4 h-4" />
                        <span>View</span>
                      </button>
                      <button className="flex-1 btn-primary text-sm flex items-center justify-center space-x-2">
                        <TrendingUp className="w-4 h-4" />
                        <span>Trade</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="card text-center py-12">
              <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-2">No favorites yet</p>
              <p className="text-sm text-slate-500">Add pools to your favorites to track them easily</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Favorites

