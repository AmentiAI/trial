# Database Integration Guide

## 🎉 Your Neon PostgreSQL Database is Integrated!

This Alkanes Explorer now uses your Neon database to provide advanced features like favorites, watchlist, price alerts, and user analytics.

## 🗄️ Database Schema

### Tables Created

1. **favorites** - Save favorite pools
   - `id` - Primary key
   - `user_address` - Bitcoin address
   - `pool_id` - Pool identifier
   - `created_at` - Timestamp

2. **watchlist** - Track alkanes of interest
   - `id` - Primary key
   - `user_address` - Bitcoin address
   - `alkane_id` - Alkane identifier
   - `notes` - Optional notes
   - `created_at` - Timestamp

3. **price_alerts** - Set price notifications
   - `id` - Primary key
   - `user_address` - Bitcoin address
   - `pool_id` - Pool identifier
   - `target_price` - Alert trigger price
   - `condition` - 'above' or 'below'
   - `is_active` - Alert status
   - `created_at` - Timestamp

4. **user_analytics** - Track user activity
   - `id` - Primary key
   - `user_address` - Bitcoin address (unique)
   - `total_searches` - Search count
   - `last_active` - Last activity timestamp
   - `favorite_pools` - Array of favorite pool IDs

5. **cached_pools** - Cache pool data
   - `id` - Primary key
   - `pool_id` - Pool identifier (unique)
   - `data` - JSON data
   - `last_updated` - Cache timestamp

## 🚀 Running the Full Stack

### Start Backend + Frontend Together
```bash
npm run dev:full
```

This runs:
- **Frontend** (Vite): http://localhost:5173
- **Backend** (Express): http://localhost:3001

### Or Run Separately

**Frontend only:**
```bash
npm run dev
```

**Backend only:**
```bash
npm run server
```

## 🔌 Backend API Endpoints

Base URL: `http://localhost:3001/api`

### Favorites
- `GET /favorites/:userAddress` - Get user's favorites
- `POST /favorites` - Add favorite
  ```json
  {
    "userAddress": "bc1p...",
    "poolId": "2:68441"
  }
  ```
- `DELETE /favorites` - Remove favorite

### Watchlist
- `GET /watchlist/:userAddress` - Get user's watchlist
- `POST /watchlist` - Add to watchlist
  ```json
  {
    "userAddress": "bc1p...",
    "alkaneId": "2:68441",
    "notes": "Interesting project"
  }
  ```
- `DELETE /watchlist` - Remove from watchlist

### Price Alerts
- `GET /alerts/:userAddress` - Get active alerts
- `POST /alerts` - Create alert
  ```json
  {
    "userAddress": "bc1p...",
    "poolId": "2:68441",
    "targetPrice": 100.50,
    "condition": "above"
  }
  ```
- `DELETE /alerts/:alertId` - Deactivate alert

### User Analytics
- `GET /analytics/:userAddress` - Get user stats

### System
- `GET /health` - Health check
- `GET /stats` - Global statistics

## 🌟 New Features

### 1. Favorites Page (`/favorites`)
- Save favorite pools for quick access
- View pool statistics
- Remove pools from favorites
- Demo address available for testing

### 2. Watchlist Page (`/watchlist`)
- Track alkanes you're interested in
- Add custom notes for each item
- Edit notes inline
- See quick stats for watched items

### 3. Database-Backed Features
- Persistent user data
- Fast caching for pool information
- User activity tracking
- Search history

## 🔧 Environment Variables

Your `.env.local` file contains:
```
NEON_DATABASE=postgresql://neondb_owner:npg_...@ep-snowy-star-adanudhg-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

**⚠️ Keep this file secure! It's in `.gitignore` to prevent accidental commits.**

## 🎨 Frontend Integration

The frontend connects to the backend via `src/utils/backend.js`:

```javascript
import { backendApi } from '../utils/backend'

// Example usage
const favorites = await backendApi.getFavorites(userAddress)
await backendApi.addFavorite(userAddress, poolId)
```

## 🧪 Testing

### Test the Database Connection
```bash
npm run server
```

Look for: `✅ Connected to Neon PostgreSQL database`

### Test a Frontend Feature
1. Start both servers: `npm run dev:full`
2. Open http://localhost:5173/favorites
3. Click "Use Demo" to test with demo address
4. Add a favorite pool (e.g., `2:68441`)
5. Check your Neon database to see the data!

## 📊 Database Management

### View Your Data in Neon Dashboard
1. Go to https://console.neon.tech
2. Select your project
3. Open SQL Editor
4. Run queries like:
```sql
SELECT * FROM favorites;
SELECT * FROM watchlist;
SELECT * FROM price_alerts;
```

### Reset Tables (if needed)
```sql
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS watchlist CASCADE;
DROP TABLE IF EXISTS price_alerts CASCADE;
DROP TABLE IF EXISTS user_analytics CASCADE;
DROP TABLE IF EXISTS cached_pools CASCADE;
```

Then restart the server to recreate tables.

## 🔐 Security Best Practices

1. **Never commit `.env.local`** ✅ (already in .gitignore)
2. **Use environment variables** for sensitive data
3. **Validate user input** on the backend
4. **Use HTTPS** in production
5. **Implement rate limiting** for API endpoints
6. **Add authentication** for production use

## 🚀 Production Deployment

### Deploy Backend
Options:
- **Heroku**: Easy Node.js hosting
- **Railway**: Modern deployment platform
- **Vercel**: Serverless functions
- **Fly.io**: Global edge deployment

### Update Frontend API URL
In `src/utils/backend.js`, change:
```javascript
const BACKEND_URL = 'https://your-backend.herokuapp.com/api'
```

### Environment Variables
Set `NEON_DATABASE` in your hosting platform's environment variables.

## 📈 Performance Tips

1. **Connection Pooling**: Already configured in `server/db.js`
2. **Caching**: Use the `cached_pools` table
3. **Indexes**: Already created for common queries
4. **Pagination**: Implemented in API endpoints

## 🆘 Troubleshooting

### "Failed to connect to database"
- Check your `.env.local` file exists
- Verify the connection string is correct
- Ensure your Neon database is active

### "CORS error"
- Backend must be running on port 3001
- CORS is enabled in `server/index.js`

### "Table doesn't exist"
- Database auto-initializes on startup
- Check server logs for errors
- Manually run initialization if needed

## 🎯 Next Steps

1. ✅ Database integrated
2. ✅ Favorites and Watchlist working
3. 🔜 Add price alert monitoring (background job)
4. 🔜 Implement user authentication
5. 🔜 Add email notifications
6. 🔜 Create admin dashboard

## 💡 Feature Ideas

- **Portfolio Tracking**: Track user's holdings
- **Trade History**: Store user trades
- **Custom Dashboards**: Personalized views
- **Social Features**: Share favorites
- **API Key Management**: Rate limiting per user
- **Notification System**: Webhooks for alerts

---

**Your Alkanes Explorer is now powered by Neon PostgreSQL!** 🚀

Need help? Check the server logs or Neon console for diagnostics.

