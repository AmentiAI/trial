const API_ENDPOINT = 'https://api.alkanode.com/rpc'

export const alkaneApi = {
  async makeRequest(method, params = {}) {
    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method,
          params,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error.message || 'API Error')
      }

      return data.result
    } catch (error) {
      console.error('API Request failed:', error)
      throw error
    }
  },

  // Essentials APIs
  async getAddressBalances(address, includeOutpoints = false) {
    return this.makeRequest('essentials.get_address_balances', {
      address,
      include_outpoints: includeOutpoints,
    })
  },

  async getHolders(alkane, limit = 50, page = 1) {
    return this.makeRequest('essentials.get_holders', {
      alkane,
      limit,
      page,
    })
  },

  async getKeys(alkane, limit = 10, page = 1, tryDecodeUtf8 = true) {
    return this.makeRequest('essentials.get_keys', {
      alkane,
      limit,
      page,
      try_decode_utf8: tryDecodeUtf8,
    })
  },

  async getOutpointBalances(outpoint) {
    return this.makeRequest('essentials.get_outpoint_balances', {
      outpoint,
    })
  },

  async getAddressOutpoints(address) {
    return this.makeRequest('essentials.get_address_outpoints', {
      address,
    })
  },

  async ping() {
    return this.makeRequest('essentials.ping', {})
  },

  // AMM Data APIs
  async getCandles(pool, timeframe = 'h1', side = 'base', limit = 50, page = 1) {
    return this.makeRequest('ammdata.get_candles', {
      pool,
      timeframe,
      side,
      limit,
      page,
    })
  },

  async getTrades(pool, side = 'base', limit = 20, page = 1, sort = 'ts', dir = 'desc') {
    return this.makeRequest('ammdata.get_trades', {
      pool,
      side,
      limit,
      page,
      sort,
      dir,
    })
  },

  async getPools(limit = 100, page = 1) {
    const response = await this.makeRequest('ammdata.get_pools', {
      limit,
      page,
    })
    
    // Convert pools object to array for easier rendering
    if (response && response.pools) {
      const poolsArray = Object.entries(response.pools).map(([poolId, poolData]) => ({
        pool: poolId,
        base: poolData.base,
        base_reserve: poolData.base_reserve,
        quote: poolData.quote,
        quote_reserve: poolData.quote_reserve,
        source: poolData.source,
      }))
      
      return {
        ...response,
        poolsArray,
      }
    }
    
    return response
  },

  async findBestSwapPath(tokenIn, tokenOut, amountIn, amountOutMin = '0', maxHops = 3) {
    return this.makeRequest('ammdata.find_best_swap_path', {
      mode: 'exact_in',
      token_in: tokenIn,
      token_out: tokenOut,
      amount_in: amountIn,
      amount_out_min: amountOutMin,
      max_hops: maxHops,
    })
  },

  async getBestMevSwap(token, feeBps = 50, maxHops = 3) {
    return this.makeRequest('ammdata.get_best_mev_swap', {
      token,
      fee_bps: feeBps,
      max_hops: maxHops,
    })
  },

  async ammPing() {
    return this.makeRequest('ammdata.ping', {})
  },
}

export default alkaneApi

