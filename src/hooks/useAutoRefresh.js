import { useEffect, useRef } from 'react'

/**
 * Custom hook for auto-refreshing data every interval
 * @param {Function} callback - Function to call on each refresh
 * @param {number} interval - Interval in milliseconds (default: 5000ms = 5s)
 * @param {boolean} enabled - Whether auto-refresh is enabled
 */
export const useAutoRefresh = (callback, interval = 5000, enabled = true) => {
  const savedCallback = useRef()

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  // Set up the interval
  useEffect(() => {
    if (!enabled) return

    const tick = () => {
      if (savedCallback.current) {
        savedCallback.current()
      }
    }

    // Call immediately on mount
    tick()

    // Then set up interval
    const id = setInterval(tick, interval)

    return () => clearInterval(id)
  }, [interval, enabled])
}

export default useAutoRefresh

