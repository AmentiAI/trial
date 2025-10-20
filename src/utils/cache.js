// Data caching utility with localStorage

const CACHE_PREFIX = 'alkanes_cache_'
const CACHE_VERSION = 'v1'

export const cache = {
  // Set cache with expiration time in milliseconds
  set(key, data, expirationMs = 60000) {
    const cacheKey = `${CACHE_PREFIX}${CACHE_VERSION}_${key}`
    const cacheData = {
      data,
      timestamp: Date.now(),
      expirationMs,
    }
    try {
      localStorage.setItem(cacheKey, JSON.stringify(cacheData))
    } catch (error) {
      console.warn('Failed to set cache:', error)
      // Clear old cache if storage is full
      this.clearOldCache()
    }
  },

  // Get cache if not expired
  get(key) {
    const cacheKey = `${CACHE_PREFIX}${CACHE_VERSION}_${key}`
    try {
      const cached = localStorage.getItem(cacheKey)
      if (!cached) return null

      const cacheData = JSON.parse(cached)
      const now = Date.now()
      
      // Check if expired
      if (now - cacheData.timestamp > cacheData.expirationMs) {
        this.remove(key)
        return null
      }

      return cacheData.data
    } catch (error) {
      console.warn('Failed to get cache:', error)
      return null
    }
  },

  // Remove specific cache
  remove(key) {
    const cacheKey = `${CACHE_PREFIX}${CACHE_VERSION}_${key}`
    try {
      localStorage.removeItem(cacheKey)
    } catch (error) {
      console.warn('Failed to remove cache:', error)
    }
  },

  // Clear all app cache
  clear() {
    try {
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key)
        }
      })
    } catch (error) {
      console.warn('Failed to clear cache:', error)
    }
  },

  // Clear only expired cache
  clearExpired() {
    try {
      const keys = Object.keys(localStorage)
      const now = Date.now()
      
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          const cached = localStorage.getItem(key)
          if (cached) {
            try {
              const cacheData = JSON.parse(cached)
              if (now - cacheData.timestamp > cacheData.expirationMs) {
                localStorage.removeItem(key)
              }
            } catch (error) {
              // Invalid cache, remove it
              localStorage.removeItem(key)
            }
          }
        }
      })
    } catch (error) {
      console.warn('Failed to clear expired cache:', error)
    }
  },

  // Clear old cache (oldest 50%)
  clearOldCache() {
    try {
      const keys = Object.keys(localStorage)
      const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX))
      
      // Get timestamps
      const cacheItems = cacheKeys.map(key => {
        try {
          const cached = localStorage.getItem(key)
          const cacheData = JSON.parse(cached)
          return { key, timestamp: cacheData.timestamp }
        } catch {
          return { key, timestamp: 0 }
        }
      })

      // Sort by timestamp
      cacheItems.sort((a, b) => a.timestamp - b.timestamp)

      // Remove oldest 50%
      const toRemove = cacheItems.slice(0, Math.ceil(cacheItems.length / 2))
      toRemove.forEach(item => localStorage.removeItem(item.key))
    } catch (error) {
      console.warn('Failed to clear old cache:', error)
    }
  },

  // Get cache size info
  getInfo() {
    try {
      const keys = Object.keys(localStorage)
      const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX))
      
      let totalSize = 0
      cacheKeys.forEach(key => {
        const item = localStorage.getItem(key)
        totalSize += item ? item.length : 0
      })

      return {
        count: cacheKeys.length,
        sizeKB: (totalSize / 1024).toFixed(2),
      }
    } catch (error) {
      console.warn('Failed to get cache info:', error)
      return { count: 0, sizeKB: 0 }
    }
  },
}

// Cached API wrapper
export const cachedApi = {
  async fetch(apiFunction, cacheKey, expirationMs = 60000) {
    // Try to get from cache first
    const cached = cache.get(cacheKey)
    if (cached) {
      return cached
    }

    // Fetch from API
    const data = await apiFunction()
    
    // Cache the result
    cache.set(cacheKey, data, expirationMs)
    
    return data
  },
}

// Clear expired cache on app start
cache.clearExpired()

