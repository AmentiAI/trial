# API Usage Examples

This document provides practical examples of how to use the Alkanode API integrated into this application.

## Import the API

```javascript
import alkaneApi from './utils/api'
```

## Essentials API Examples

### 1. Get Address Balances

```javascript
// Basic usage
const balances = await alkaneApi.getAddressBalances(
  'bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8'
)

// With outpoints included
const balancesWithOutpoints = await alkaneApi.getAddressBalances(
  'bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8',
  true
)

// Example response structure
// {
//   "2:68441": 1000000,
//   "2:12345": 500000
// }
```

### 2. Get Holders

```javascript
// Get first page of holders
const holders = await alkaneApi.getHolders('2:68441', 50, 1)

// Get second page
const holdersPage2 = await alkaneApi.getHolders('2:68441', 50, 2)

// Get top 10 holders only
const topHolders = await alkaneApi.getHolders('2:68441', 10, 1)

// Example response structure
// [
//   { address: "bc1p...", balance: 1000000 },
//   { address: "bc1q...", balance: 500000 }
// ]
```

### 3. Get Keys

```javascript
// Get keys with UTF-8 decoding
const keys = await alkaneApi.getKeys('2:68441', 10, 1, true)

// Get keys without UTF-8 decoding
const rawKeys = await alkaneApi.getKeys('2:68441', 10, 1, false)

// Get more keys (next page)
const moreKeys = await alkaneApi.getKeys('2:68441', 10, 2, true)
```

### 4. Get Outpoint Balances

```javascript
// Check balances for specific outpoint
const outpointBalances = await alkaneApi.getOutpointBalances(
  'a1b2c3d4e5f6...transaction_id_hex...:1'
)

// Example response structure
// {
//   "2:68441": 250000,
//   "2:99999": 100000
// }
```

### 5. Get Address Outpoints

```javascript
// Get all outpoints for an address
const outpoints = await alkaneApi.getAddressOutpoints(
  'bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8'
)

// Example response structure
// [
//   "txid1:0",
//   "txid2:1",
//   "txid3:0"
// ]
```

### 6. Ping Essentials API

```javascript
// Check if API is responding
try {
  const pong = await alkaneApi.ping()
  console.log('API is online:', pong)
} catch (error) {
  console.log('API is offline')
}
```

## AMM Data API Examples

### 1. Get Candles (Chart Data)

```javascript
// Get 1-hour candles
const candles1h = await alkaneApi.getCandles('2:68441', 'h1', 'base', 50, 1)

// Get 5-minute candles
const candles5m = await alkaneApi.getCandles('2:68441', 'm5', 'base', 100, 1)

// Get daily candles
const candlesDaily = await alkaneApi.getCandles('2:68441', 'd1', 'base', 30, 1)

// Available timeframes: m5, m15, m30, h1, h4, d1, w1

// Example response structure
// [
//   {
//     timestamp: 1234567890,
//     open: 75.50,
//     high: 78.20,
//     low: 74.30,
//     close: 76.80,
//     volume: 12500
//   }
// ]
```

### 2. Get Trades

```javascript
// Get recent trades (default: newest first)
const recentTrades = await alkaneApi.getTrades('2:68441', 'base', 20, 1)

// Get more trades (page 2)
const moreTrades = await alkaneApi.getTrades('2:68441', 'base', 20, 2)

// Get trades sorted by timestamp ascending
const oldestTrades = await alkaneApi.getTrades(
  '2:68441',
  'base',
  20,
  1,
  'ts',
  'asc'
)

// Example response structure
// [
//   {
//     timestamp: 1234567890,
//     type: "buy",
//     price: 76.50,
//     amount: 100,
//     total: 7650
//   }
// ]
```

### 3. Get Pools

```javascript
// Get first 100 pools
const pools = await alkaneApi.getPools(100, 1)

// Get next page of pools
const morePools = await alkaneApi.getPools(100, 2)

// Get just 20 pools
const limitedPools = await alkaneApi.getPools(20, 1)

// Example response structure
// [
//   {
//     pool: "2:68441",
//     liquidity: 1000000,
//     volume24h: 250000,
//     apy: 45.5
//   }
// ]
```

### 4. Find Best Swap Path

```javascript
// Find optimal swap route
const swapPath = await alkaneApi.findBestSwapPath(
  '2:111',    // token in
  '2:222',    // token out
  '100000',   // amount in
  '0',        // min amount out (0 for any)
  3           // max hops
)

// With minimum output requirement
const swapPathWithMin = await alkaneApi.findBestSwapPath(
  '2:111',
  '2:222',
  '100000',
  '95000',    // require at least 95000 out
  3
)

// Direct swap (1 hop only)
const directSwap = await alkaneApi.findBestSwapPath(
  '2:111',
  '2:222',
  '100000',
  '0',
  1
)

// Example response structure
// {
//   path: ["2:111", "2:333", "2:222"],
//   amount_out: "98500",
//   hops: 2,
//   price_impact: 0.015
// }
```

### 5. Get Best MEV Swap

```javascript
// Find MEV opportunities
const mevSwap = await alkaneApi.getBestMevSwap('2:111', 50, 3)

// With different fee (100 basis points = 1%)
const mevSwapHigherFee = await alkaneApi.getBestMevSwap('2:111', 100, 3)

// Allow more hops for complex arbitrage
const complexMev = await alkaneApi.getBestMevSwap('2:111', 50, 5)

// Example response structure
// {
//   profit: "2500",
//   route: ["2:111", "2:222", "2:333", "2:111"],
//   estimated_return: "102500"
// }
```

### 6. Ping AMM API

```javascript
// Check AMM API status
try {
  const pong = await alkaneApi.ammPing()
  console.log('AMM API is online:', pong)
} catch (error) {
  console.log('AMM API is offline')
}
```

## Advanced Usage Patterns

### Parallel Requests

```javascript
// Load multiple data sources simultaneously
const [pools, trades, candles] = await Promise.all([
  alkaneApi.getPools(10, 1),
  alkaneApi.getTrades('2:68441', 'base', 20, 1),
  alkaneApi.getCandles('2:68441', 'h1', 'base', 50, 1)
])
```

### Error Handling

```javascript
try {
  const balances = await alkaneApi.getAddressBalances(address)
  
  if (!balances || Object.keys(balances).length === 0) {
    console.log('No balances found')
  } else {
    // Process balances
    Object.entries(balances).forEach(([token, amount]) => {
      console.log(`Token ${token}: ${amount}`)
    })
  }
} catch (error) {
  console.error('Failed to fetch balances:', error.message)
  // Show user-friendly error message
}
```

### Pagination Loop

```javascript
// Get all holders (multiple pages)
async function getAllHolders(alkane) {
  const holders = []
  let page = 1
  let hasMore = true
  
  while (hasMore) {
    const pageHolders = await alkaneApi.getHolders(alkane, 50, page)
    
    if (pageHolders && pageHolders.length > 0) {
      holders.push(...pageHolders)
      page++
    } else {
      hasMore = false
    }
  }
  
  return holders
}
```

### Caching Strategy

```javascript
// Simple cache implementation
const cache = new Map()
const CACHE_DURATION = 60000 // 1 minute

async function getCachedPools() {
  const cacheKey = 'pools'
  const cached = cache.get(cacheKey)
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data
  }
  
  const data = await alkaneApi.getPools(100, 1)
  cache.set(cacheKey, { data, timestamp: Date.now() })
  
  return data
}
```

### Real-time Updates

```javascript
// Poll for updates every 10 seconds
function startRealtimeUpdates(poolId, callback) {
  const interval = setInterval(async () => {
    try {
      const trades = await alkaneApi.getTrades(poolId, 'base', 10, 1)
      callback(trades)
    } catch (error) {
      console.error('Update failed:', error)
    }
  }, 10000)
  
  return () => clearInterval(interval) // cleanup function
}

// Usage
const stopUpdates = startRealtimeUpdates('2:68441', (trades) => {
  console.log('New trades:', trades)
})

// Later: stopUpdates()
```

### Data Transformation

```javascript
// Transform candles for charting library
async function getChartData(poolId, timeframe) {
  const candles = await alkaneApi.getCandles(poolId, timeframe, 'base', 100, 1)
  
  return candles.map(candle => ({
    x: new Date(candle.timestamp),
    y: [candle.open, candle.high, candle.low, candle.close],
    volume: candle.volume
  }))
}
```

### Calculate Statistics

```javascript
// Calculate holder statistics
async function getHolderStats(alkane) {
  const holders = await alkaneApi.getHolders(alkane, 100, 1)
  
  const totalSupply = holders.reduce((sum, h) => sum + h.balance, 0)
  const topHolderPercent = (holders[0].balance / totalSupply) * 100
  const avgHolding = totalSupply / holders.length
  
  return {
    totalHolders: holders.length,
    totalSupply,
    topHolderPercent,
    avgHolding,
    concentration: topHolderPercent > 50 ? 'High' : 'Distributed'
  }
}
```

## React Component Examples

### useEffect Hook

```javascript
function PoolDashboard() {
  const [pools, setPools] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    async function loadPools() {
      try {
        setLoading(true)
        const data = await alkaneApi.getPools(20, 1)
        setPools(data)
      } catch (error) {
        console.error('Failed to load pools:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadPools()
  }, []) // Run once on mount
  
  return (
    <div>
      {loading ? <Spinner /> : <PoolList pools={pools} />}
    </div>
  )
}
```

### Custom Hook

```javascript
function usePoolData(poolId) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  useEffect(() => {
    let cancelled = false
    
    async function fetchData() {
      try {
        setLoading(true)
        const [candles, trades] = await Promise.all([
          alkaneApi.getCandles(poolId, 'h1', 'base', 50, 1),
          alkaneApi.getTrades(poolId, 'base', 20, 1)
        ])
        
        if (!cancelled) {
          setData({ candles, trades })
        }
      } catch (err) {
        if (!cancelled) {
          setError(err)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    
    fetchData()
    
    return () => {
      cancelled = true
    }
  }, [poolId])
  
  return { data, loading, error }
}
```

## Tips and Best Practices

1. **Always handle errors** - Network requests can fail
2. **Use loading states** - Provide feedback to users
3. **Cache when appropriate** - Reduce API calls
4. **Validate inputs** - Check addresses and IDs before API calls
5. **Implement retries** - For transient failures
6. **Rate limiting** - Don't overwhelm the API
7. **Batch requests** - Use Promise.all for parallel calls
8. **Clean up** - Cancel pending requests on unmount

---

**For more details, see the official Alkanode API documentation.**

