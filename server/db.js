import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env.local') });

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.NEON_DATABASE,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to Neon PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// Initialize database tables
export async function initializeDatabase() {
  const client = await pool.connect();
  try {
    // Create favorites table
    await client.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_address VARCHAR(255) NOT NULL,
        pool_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_address, pool_id)
      );
    `);

    // Create watchlist table
    await client.query(`
      CREATE TABLE IF NOT EXISTS watchlist (
        id SERIAL PRIMARY KEY,
        user_address VARCHAR(255) NOT NULL,
        alkane_id VARCHAR(255) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_address, alkane_id)
      );
    `);

    // Create price alerts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS price_alerts (
        id SERIAL PRIMARY KEY,
        user_address VARCHAR(255) NOT NULL,
        pool_id VARCHAR(255) NOT NULL,
        target_price DECIMAL NOT NULL,
        condition VARCHAR(10) NOT NULL CHECK (condition IN ('above', 'below')),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create user analytics table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_analytics (
        id SERIAL PRIMARY KEY,
        user_address VARCHAR(255) UNIQUE NOT NULL,
        total_searches INTEGER DEFAULT 0,
        last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        favorite_pools TEXT[]
      );
    `);

    // Create cached pool data table
    await client.query(`
      CREATE TABLE IF NOT EXISTS cached_pools (
        id SERIAL PRIMARY KEY,
        pool_id VARCHAR(255) UNIQUE NOT NULL,
        data JSONB NOT NULL,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_favorites_user 
      ON favorites(user_address);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_watchlist_user 
      ON watchlist(user_address);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_alerts_user 
      ON price_alerts(user_address, is_active);
    `);

    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Database query functions

// Favorites
export async function addFavorite(userAddress, poolId) {
  const query = `
    INSERT INTO favorites (user_address, pool_id) 
    VALUES ($1, $2) 
    ON CONFLICT (user_address, pool_id) DO NOTHING
    RETURNING *;
  `;
  const result = await pool.query(query, [userAddress, poolId]);
  return result.rows[0];
}

export async function removeFavorite(userAddress, poolId) {
  const query = 'DELETE FROM favorites WHERE user_address = $1 AND pool_id = $2 RETURNING *;';
  const result = await pool.query(query, [userAddress, poolId]);
  return result.rows[0];
}

export async function getFavorites(userAddress) {
  const query = 'SELECT * FROM favorites WHERE user_address = $1 ORDER BY created_at DESC;';
  const result = await pool.query(query, [userAddress]);
  return result.rows;
}

// Watchlist
export async function addToWatchlist(userAddress, alkaneId, notes = '') {
  const query = `
    INSERT INTO watchlist (user_address, alkane_id, notes) 
    VALUES ($1, $2, $3) 
    ON CONFLICT (user_address, alkane_id) 
    DO UPDATE SET notes = $3
    RETURNING *;
  `;
  const result = await pool.query(query, [userAddress, alkaneId, notes]);
  return result.rows[0];
}

export async function removeFromWatchlist(userAddress, alkaneId) {
  const query = 'DELETE FROM watchlist WHERE user_address = $1 AND alkane_id = $2 RETURNING *;';
  const result = await pool.query(query, [userAddress, alkaneId]);
  return result.rows[0];
}

export async function getWatchlist(userAddress) {
  const query = 'SELECT * FROM watchlist WHERE user_address = $1 ORDER BY created_at DESC;';
  const result = await pool.query(query, [userAddress]);
  return result.rows;
}

// Price Alerts
export async function createPriceAlert(userAddress, poolId, targetPrice, condition) {
  const query = `
    INSERT INTO price_alerts (user_address, pool_id, target_price, condition) 
    VALUES ($1, $2, $3, $4) 
    RETURNING *;
  `;
  const result = await pool.query(query, [userAddress, poolId, targetPrice, condition]);
  return result.rows[0];
}

export async function getActiveAlerts(userAddress) {
  const query = `
    SELECT * FROM price_alerts 
    WHERE user_address = $1 AND is_active = true 
    ORDER BY created_at DESC;
  `;
  const result = await pool.query(query, [userAddress]);
  return result.rows;
}

export async function deactivateAlert(alertId) {
  const query = 'UPDATE price_alerts SET is_active = false WHERE id = $1 RETURNING *;';
  const result = await pool.query(query, [alertId]);
  return result.rows[0];
}

// User Analytics
export async function updateUserAnalytics(userAddress) {
  const query = `
    INSERT INTO user_analytics (user_address, total_searches, last_active) 
    VALUES ($1, 1, CURRENT_TIMESTAMP) 
    ON CONFLICT (user_address) 
    DO UPDATE SET 
      total_searches = user_analytics.total_searches + 1,
      last_active = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const result = await pool.query(query, [userAddress]);
  return result.rows[0];
}

export async function getUserAnalytics(userAddress) {
  const query = 'SELECT * FROM user_analytics WHERE user_address = $1;';
  const result = await pool.query(query, [userAddress]);
  return result.rows[0];
}

// Cached Pool Data
export async function cachePoolData(poolId, data) {
  const query = `
    INSERT INTO cached_pools (pool_id, data, last_updated) 
    VALUES ($1, $2, CURRENT_TIMESTAMP) 
    ON CONFLICT (pool_id) 
    DO UPDATE SET 
      data = $2,
      last_updated = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const result = await pool.query(query, [poolId, JSON.stringify(data)]);
  return result.rows[0];
}

export async function getCachedPoolData(poolId, maxAgeMinutes = 5) {
  const query = `
    SELECT * FROM cached_pools 
    WHERE pool_id = $1 
    AND last_updated > CURRENT_TIMESTAMP - INTERVAL '${maxAgeMinutes} minutes';
  `;
  const result = await pool.query(query, [poolId]);
  return result.rows[0];
}

export async function getAllStats() {
  const query = `
    SELECT 
      (SELECT COUNT(*) FROM favorites) as total_favorites,
      (SELECT COUNT(*) FROM watchlist) as total_watchlist,
      (SELECT COUNT(*) FROM price_alerts WHERE is_active = true) as active_alerts,
      (SELECT COUNT(DISTINCT user_address) FROM user_analytics) as total_users,
      (SELECT SUM(total_searches) FROM user_analytics) as total_searches;
  `;
  const result = await pool.query(query);
  return result.rows[0];
}

export default pool;

