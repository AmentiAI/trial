import express from 'express';
import cors from 'cors';
import { 
  initializeDatabase, 
  addFavorite, 
  removeFavorite, 
  getFavorites,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  createPriceAlert,
  getActiveAlerts,
  deactivateAlert,
  updateUserAnalytics,
  getUserAnalytics,
  cachePoolData,
  getCachedPoolData,
  getAllStats
} from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database on startup
initializeDatabase().catch(console.error);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await getAllStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Favorites endpoints
app.get('/api/favorites/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;
    const favorites = await getFavorites(userAddress);
    res.json(favorites);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

app.post('/api/favorites', async (req, res) => {
  try {
    const { userAddress, poolId } = req.body;
    
    if (!userAddress || !poolId) {
      return res.status(400).json({ error: 'userAddress and poolId are required' });
    }
    
    const favorite = await addFavorite(userAddress, poolId);
    await updateUserAnalytics(userAddress);
    
    res.json({ success: true, favorite });
  } catch (error) {
    console.error('Error adding favorite:', error);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

app.delete('/api/favorites', async (req, res) => {
  try {
    const { userAddress, poolId } = req.body;
    
    if (!userAddress || !poolId) {
      return res.status(400).json({ error: 'userAddress and poolId are required' });
    }
    
    const removed = await removeFavorite(userAddress, poolId);
    res.json({ success: true, removed });
  } catch (error) {
    console.error('Error removing favorite:', error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

// Watchlist endpoints
app.get('/api/watchlist/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;
    const watchlist = await getWatchlist(userAddress);
    res.json(watchlist);
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
});

app.post('/api/watchlist', async (req, res) => {
  try {
    const { userAddress, alkaneId, notes } = req.body;
    
    if (!userAddress || !alkaneId) {
      return res.status(400).json({ error: 'userAddress and alkaneId are required' });
    }
    
    const item = await addToWatchlist(userAddress, alkaneId, notes);
    await updateUserAnalytics(userAddress);
    
    res.json({ success: true, item });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
});

app.delete('/api/watchlist', async (req, res) => {
  try {
    const { userAddress, alkaneId } = req.body;
    
    if (!userAddress || !alkaneId) {
      return res.status(400).json({ error: 'userAddress and alkaneId are required' });
    }
    
    const removed = await removeFromWatchlist(userAddress, alkaneId);
    res.json({ success: true, removed });
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
});

// Price Alerts endpoints
app.get('/api/alerts/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;
    const alerts = await getActiveAlerts(userAddress);
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

app.post('/api/alerts', async (req, res) => {
  try {
    const { userAddress, poolId, targetPrice, condition } = req.body;
    
    if (!userAddress || !poolId || !targetPrice || !condition) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (!['above', 'below'].includes(condition)) {
      return res.status(400).json({ error: 'Condition must be "above" or "below"' });
    }
    
    const alert = await createPriceAlert(userAddress, poolId, targetPrice, condition);
    await updateUserAnalytics(userAddress);
    
    res.json({ success: true, alert });
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

app.delete('/api/alerts/:alertId', async (req, res) => {
  try {
    const { alertId } = req.params;
    const deactivated = await deactivateAlert(alertId);
    res.json({ success: true, deactivated });
  } catch (error) {
    console.error('Error deactivating alert:', error);
    res.status(500).json({ error: 'Failed to deactivate alert' });
  }
});

// User Analytics endpoints
app.get('/api/analytics/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;
    const analytics = await getUserAnalytics(userAddress);
    res.json(analytics || { total_searches: 0, last_active: null });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Cached Pool Data endpoints
app.get('/api/cache/pool/:poolId', async (req, res) => {
  try {
    const { poolId } = req.params;
    const cached = await getCachedPoolData(poolId);
    
    if (cached) {
      res.json({ success: true, data: cached.data, cached: true });
    } else {
      res.json({ success: false, cached: false });
    }
  } catch (error) {
    console.error('Error fetching cached pool:', error);
    res.status(500).json({ error: 'Failed to fetch cached pool' });
  }
});

app.post('/api/cache/pool', async (req, res) => {
  try {
    const { poolId, data } = req.body;
    
    if (!poolId || !data) {
      return res.status(400).json({ error: 'poolId and data are required' });
    }
    
    const cached = await cachePoolData(poolId, data);
    res.json({ success: true, cached });
  } catch (error) {
    console.error('Error caching pool data:', error);
    res.status(500).json({ error: 'Failed to cache pool data' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

export default app;

