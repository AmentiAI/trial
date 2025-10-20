import React, { useState, useEffect } from 'react'
import { Eye, Plus, Trash2, Edit2, Save } from 'lucide-react'
import { backendApi } from '../utils/backend'

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [userAddress, setUserAddress] = useState('')
  const [newAlkaneId, setNewAlkaneId] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editNotes, setEditNotes] = useState('')

  const demoAddress = 'bc1pdemo123'

  useEffect(() => {
    if (userAddress) {
      loadWatchlist()
    }
  }, [userAddress])

  const loadWatchlist = async () => {
    try {
      setLoading(true)
      const data = await backendApi.getWatchlist(userAddress)
      setWatchlist(data)
    } catch (error) {
      console.error('Failed to load watchlist:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToWatchlist = async (e) => {
    e.preventDefault()
    if (!newAlkaneId) return

    try {
      await backendApi.addToWatchlist(userAddress, newAlkaneId, newNotes)
      setNewAlkaneId('')
      setNewNotes('')
      loadWatchlist()
    } catch (error) {
      console.error('Failed to add to watchlist:', error)
      alert('Failed to add to watchlist. Please try again.')
    }
  }

  const handleRemoveFromWatchlist = async (alkaneId) => {
    try {
      await backendApi.removeFromWatchlist(userAddress, alkaneId)
      loadWatchlist()
    } catch (error) {
      console.error('Failed to remove from watchlist:', error)
      alert('Failed to remove from watchlist. Please try again.')
    }
  }

  const handleUpdateNotes = async (alkaneId, notes) => {
    try {
      await backendApi.addToWatchlist(userAddress, alkaneId, notes)
      setEditingId(null)
      loadWatchlist()
    } catch (error) {
      console.error('Failed to update notes:', error)
      alert('Failed to update notes. Please try again.')
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Watchlist
        </h1>
        <p className="text-slate-400 mt-2">Keep track of alkanes you're interested in</p>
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
          {/* Add to Watchlist Form */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Plus className="w-6 h-6 text-primary-400" />
              <span>Add to Watchlist</span>
            </h3>
            <form onSubmit={handleAddToWatchlist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Alkane ID
                </label>
                <input
                  type="text"
                  placeholder="e.g., 2:68441"
                  value={newAlkaneId}
                  onChange={(e) => setNewAlkaneId(e.target.value)}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  placeholder="Add notes about why you're watching this alkane..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="input-field w-full h-24 resize-none"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Add to Watchlist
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

          {/* Watchlist Items */}
          {loading ? (
            <div className="card text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-slate-400">Loading watchlist...</p>
            </div>
          ) : watchlist.length > 0 ? (
            <div className="space-y-4">
              {watchlist.map((item) => (
                <div key={item.id} className="card hover:border-primary-500/50 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Eye className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-bold text-xl">{item.alkane_id}</h3>
                          <span className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-xs">
                            Watching
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mb-3">
                          Added {new Date(item.created_at).toLocaleString()}
                        </p>
                        
                        {editingId === item.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="input-field w-full h-24 resize-none"
                              placeholder="Add notes..."
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleUpdateNotes(item.alkane_id, editNotes)}
                                className="btn-primary text-sm flex items-center space-x-2"
                              >
                                <Save className="w-4 h-4" />
                                <span>Save</span>
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="btn-secondary text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {item.notes && (
                              <div className="p-3 bg-slate-900/50 rounded-lg mb-3">
                                <p className="text-sm text-slate-300">{item.notes}</p>
                              </div>
                            )}
                            <button
                              onClick={() => {
                                setEditingId(item.id)
                                setEditNotes(item.notes || '')
                              }}
                              className="text-sm text-primary-400 hover:text-primary-300 flex items-center space-x-1"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>{item.notes ? 'Edit notes' : 'Add notes'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveFromWatchlist(item.alkane_id)}
                      className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 ml-4"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Quick Stats */}
                  <div className="mt-4 pt-4 border-t border-slate-700 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-400">Alkane ID</p>
                      <p className="font-bold text-primary-400">{item.alkane_id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Status</p>
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-bold">
                        Watching
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card text-center py-12">
              <Eye className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-2">Your watchlist is empty</p>
              <p className="text-sm text-slate-500">Add alkanes to keep track of them</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Watchlist

