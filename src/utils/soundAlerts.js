// Sound alerts for price changes and events

class SoundAlerts {
  constructor() {
    this.enabled = localStorage.getItem('alkanes-sound') === 'true'
    this.audioContext = null
    this.lastPrices = new Map()
  }

  isEnabled() {
    return this.enabled
  }

  setEnabled(enabled) {
    this.enabled = enabled
    localStorage.setItem('alkanes-sound', enabled)
  }

  // Initialize audio context (must be triggered by user interaction)
  initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }
  }

  // Play a tone
  playTone(frequency = 440, duration = 0.1, volume = 0.3) {
    if (!this.enabled) return

    this.initAudioContext()
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = frequency
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + duration)
  }

  // Price increase sound
  priceUp() {
    this.playTone(800, 0.15, 0.3)
    setTimeout(() => this.playTone(1000, 0.15, 0.3), 100)
  }

  // Price decrease sound
  priceDown() {
    this.playTone(600, 0.15, 0.3)
    setTimeout(() => this.playTone(400, 0.15, 0.3), 100)
  }

  // Alert sound
  alert() {
    this.playTone(1200, 0.1, 0.4)
    setTimeout(() => this.playTone(1200, 0.1, 0.4), 150)
    setTimeout(() => this.playTone(1200, 0.1, 0.4), 300)
  }

  // Success sound
  success() {
    this.playTone(523, 0.1, 0.3) // C
    setTimeout(() => this.playTone(659, 0.1, 0.3), 100) // E
    setTimeout(() => this.playTone(784, 0.2, 0.3), 200) // G
  }

  // Error sound
  error() {
    this.playTone(300, 0.3, 0.4)
  }

  // Notification sound
  notification() {
    this.playTone(660, 0.1, 0.3)
    setTimeout(() => this.playTone(880, 0.15, 0.3), 120)
  }

  // Monitor price changes
  monitorPrice(poolId, currentPrice) {
    if (!this.enabled) return

    const lastPrice = this.lastPrices.get(poolId)
    
    if (lastPrice !== undefined) {
      const change = ((currentPrice - lastPrice) / lastPrice) * 100
      
      // Play sound if change is significant (> 1%)
      if (Math.abs(change) > 1) {
        if (change > 0) {
          this.priceUp()
        } else {
          this.priceDown()
        }
      }
    }

    this.lastPrices.set(poolId, currentPrice)
  }

  // Clear price history
  clearPriceHistory() {
    this.lastPrices.clear()
  }
}

export const soundAlerts = new SoundAlerts()
export default soundAlerts

