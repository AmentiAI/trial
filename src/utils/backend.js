const BACKEND_URL = 'http://localhost:3001/api'

export const backendApi = {
  // Favorites
  async getFavorites(userAddress) {
    const response = await fetch(`${BACKEND_URL}/favorites/${userAddress}`)
    return response.json()
  },

  async addFavorite(userAddress, poolId) {
    const response = await fetch(`${BACKEND_URL}/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userAddress, poolId })
    })
    return response.json()
  },

  async removeFavorite(userAddress, poolId) {
    const response = await fetch(`${BACKEND_URL}/favorites`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userAddress, poolId })
    })
    return response.json()
  },

  // Watchlist
  async getWatchlist(userAddress) {
    const response = await fetch(`${BACKEND_URL}/watchlist/${userAddress}`)
    return response.json()
  },

  async addToWatchlist(userAddress, alkaneId, notes = '') {
    const response = await fetch(`${BACKEND_URL}/watchlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userAddress, alkaneId, notes })
    })
    return response.json()
  },

  async removeFromWatchlist(userAddress, alkaneId) {
    const response = await fetch(`${BACKEND_URL}/watchlist`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userAddress, alkaneId })
    })
    return response.json()
  },

  // Price Alerts
  async getAlerts(userAddress) {
    const response = await fetch(`${BACKEND_URL}/alerts/${userAddress}`)
    return response.json()
  },

  async createAlert(userAddress, poolId, targetPrice, condition) {
    const response = await fetch(`${BACKEND_URL}/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userAddress, poolId, targetPrice, condition })
    })
    return response.json()
  },

  async deactivateAlert(alertId) {
    const response = await fetch(`${BACKEND_URL}/alerts/${alertId}`, {
      method: 'DELETE'
    })
    return response.json()
  },

  // User Analytics
  async getUserAnalytics(userAddress) {
    const response = await fetch(`${BACKEND_URL}/analytics/${userAddress}`)
    return response.json()
  },

  // Global Stats
  async getStats() {
    const response = await fetch(`${BACKEND_URL}/stats`)
    return response.json()
  },

  // Health Check
  async checkHealth() {
    const response = await fetch(`${BACKEND_URL}/health`)
    return response.json()
  }
}

export default backendApi

