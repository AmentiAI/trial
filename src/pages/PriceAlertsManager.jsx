import React, { useState, useEffect } from 'react'
import { Bell, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react'
import { backendApi } from '../utils/backend'

const PriceAlertsManager = () => {
  const [alerts, setAlerts] = useState([])
  const [userAddress, setUserAddress] = useState('')
  const [poolId, setPoolId] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [condition, setCondition] = useState('above')
  const [loading, setLoading] = useState(false)

  const demoAddress = 'bc1pdemo123'

  useEffect(() => {
    if (userAddress) {
      loadAlerts()
    }
  }, [userAddress])

  const loadAlerts = async () => {
    try {
      const data = await backendApi.getAlerts(userAddress)
      setAlerts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load alerts:', error)
    }
  }

  const createAlert = async (e) => {
    e.preventDefault()
    if (!poolId || !targetPrice) return

    try {
      setLoading(true)
      await backendApi.createAlert(userAddress, poolId, targetPrice, condition)
      setPoolId('')
      setTargetPrice('')
      loadAlerts()
    } catch (error) {
      console.error('Failed to create alert:', error)
      alert('Failed to create alert')
    } finally {
      setLoading(false)
    }
  }

  const deleteAlert = async (alertId) => {
    try {
      await backendApi.deactivateAlert(alertId)
      loadAlerts()
    } catch (error) {
      console.error('Failed to delete alert:', error)
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          Price Alerts Manager
        </h1>
        <p className="text-slate-400 mt-2">Set up notifications for price changes</p>
      </div>

      {/* User Address */}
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
            <button onClick={() => setUserAddress(demoAddress)} className="btn-secondary">
              Use Demo
            </button>
          </div>
        </div>
      )}

      {userAddress && (
        <>
          {/* Create Alert */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Plus className="w-6 h-6 text-primary-400" />
              <span>Create Price Alert</span>
            </h3>
            <form onSubmit={createAlert} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Pool ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 2:68441"
                    value={poolId}
                    onChange={(e) => setPoolId(e.target.value)}
                    className="input-field w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Target Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="10.50"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="input-field w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Condition
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="input-field w-full"
                  >
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating...' : 'Create Alert'}
              </button>
            </form>
          </div>

          {/* Active Alerts */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Bell className="w-6 h-6 text-primary-400" />
              <span>Active Alerts ({alerts.length})</span>
            </h3>
            {alerts.length > 0 ? (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg hover:bg-slate-900/70 transition-all group">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        alert.condition === 'above' 
                          ? 'bg-green-500/20' 
                          : 'bg-red-500/20'
                      }`}>
                        <Bell className={`w-6 h-6 ${
                          alert.condition === 'above' 
                            ? 'text-green-400' 
                            : 'text-red-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <p className="font-bold">{alert.pool_id}</p>
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            alert.condition === 'above'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {alert.condition}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400">
                          Alert when price goes {alert.condition} ${alert.target_price}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Created: {new Date(alert.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No active alerts</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="card bg-primary-500/10 border-primary-500/20">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-primary-400 flex-shrink-0 mt-1" />
              <div className="text-sm text-slate-300">
                <p className="font-medium mb-2">How Price Alerts Work:</p>
                <ul className="space-y-1">
                  <li>• Set a target price for any pool</li>
                  <li>• Choose "above" to alert when price rises</li>
                  <li>• Choose "below" to alert when price drops</li>
                  <li>• Alerts are saved in your database</li>
                  <li>• (Note: Actual notifications require backend monitoring service)</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default PriceAlertsManager

