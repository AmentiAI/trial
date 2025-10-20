# 🚀 Quick Start Guide

## Your Alkanes Explorer is Ready!

### 🎉 What You Have

✅ **Frontend**: React + Vite + TailwindCSS
✅ **Backend**: Express.js + PostgreSQL
✅ **Database**: Neon PostgreSQL (connected)
✅ **API**: All 12 Alkanode endpoints integrated
✅ **Pages**: 9 complete pages with features

---

## ⚡ Start Using It NOW

### Option 1: Start Everything (Recommended)
```bash
npm run dev:full
```

This runs:
- ✅ Frontend: http://localhost:5173
- ✅ Backend: http://localhost:3001
- ✅ Database: Connected to Neon

### Option 2: Start Frontend Only
```bash
npm run dev
```
Opens: http://localhost:5173

### Option 3: Start Backend Only
```bash
npm run server
```
API available at: http://localhost:3001/api

---

## 🎯 Try These Features Right Now

### 1. Dashboard
- Go to: http://localhost:5173
- See: Real-time stats and top pools

### 2. Pools Explorer
- Go to: http://localhost:5173/pools
- See: All liquidity pools with search

### 3. Trading Charts
- Go to: http://localhost:5173/trading
- See: Interactive price charts
- Try: Different timeframes (5M, 1H, 1D)

### 4. Address Explorer
- Go to: http://localhost:5173/address
- Click: "Use Example" button
- See: Token balances and outpoints

### 5. Favorites (Database!)
- Go to: http://localhost:5173/favorites
- Click: "Use Demo" button
- Add: A pool (e.g., `2:68441`)
- **Your data is saved in PostgreSQL!**

### 6. Watchlist (Database!)
- Go to: http://localhost:5173/watchlist
- Click: "Use Demo" button
- Add: An alkane with notes
- **Saved to your Neon database!**

---

## 🗄️ Check Your Database

### View Data in Neon Console
1. Go to: https://console.neon.tech
2. Select your project
3. Open SQL Editor
4. Run: `SELECT * FROM favorites;`
5. See your saved data!

### API Test
```bash
# Get favorites for demo user
curl http://localhost:3001/api/favorites/bc1pdemo123

# Add a favorite
curl -X POST http://localhost:3001/api/favorites \
  -H "Content-Type: application/json" \
  -d '{"userAddress":"bc1pdemo123","poolId":"2:68441"}'
```

---

## 📱 Navigation Menu

Once the site is running, you'll see these options:

1. **Dashboard** - Network overview
2. **Pools** - Browse all pools
3. **Trading** - Price charts
4. **Swap Finder** - Find swap paths
5. **Address Explorer** - Check balances
6. **Holders** - Token distribution
7. **Favorites** ⭐ - Your saved pools (Database)
8. **Watchlist** 👁️ - Tracked alkanes (Database)
9. **Analytics** - Network insights

---

## 🎨 What You'll See

### Beautiful Modern UI
- Dark gradient backgrounds
- Smooth animations
- Interactive charts
- Responsive design
- Professional styling

### Real Data
- Live Alkanode API calls
- PostgreSQL database storage
- Real-time updates
- Cached for performance

---

## 🔧 Customization

### Change Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: {
    500: '#your-color-here'
  }
}
```

### Add New Page
1. Create: `src/pages/YourPage.jsx`
2. Import in: `src/App.jsx`
3. Add route: `<Route path="/your-page" element={<YourPage />} />`
4. Add to navigation array

### Add Database Table
1. Edit: `server/db.js`
2. Add table in `initializeDatabase()`
3. Add query functions
4. Create API endpoints in `server/index.js`
5. Add frontend calls in `src/utils/backend.js`

---

## 📊 Project Stats

- **Files**: 30+ files
- **Lines of Code**: 3000+
- **Pages**: 9 complete pages
- **API Endpoints**: 12 Alkanode + 10 backend
- **Database Tables**: 5 tables
- **Components**: Fully modular
- **Documentation**: 5 comprehensive guides

---

## 🎯 First Time User Flow

1. **Run**: `npm run dev:full`
2. **Open**: http://localhost:5173
3. **Explore**: Click through all pages
4. **Try Favorites**: Save a pool
5. **Try Watchlist**: Add an alkane with notes
6. **Check Database**: Visit Neon console
7. **Customize**: Change colors and content
8. **Deploy**: Share with the world!

---

## ✅ Verification Checklist

Run through this to verify everything works:

- [ ] Frontend loads at localhost:5173
- [ ] Backend responds at localhost:3001/api/health
- [ ] Dashboard shows stats
- [ ] Pools page displays pools
- [ ] Charts render on Trading page
- [ ] Address search works
- [ ] Favorites can be added
- [ ] Watchlist saves notes
- [ ] No console errors
- [ ] Responsive on mobile

---

## 🆘 Common Issues

### Port Already in Use
```bash
# Kill process on port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Kill process on port 3001
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Database Connection Failed
- Check `.env.local` exists
- Verify connection string is correct
- Ensure Neon database is active

### Frontend Not Loading
```bash
# Clear cache and restart
rm -rf node_modules
npm install
npm run dev:full
```

---

## 🎓 Learn More

Read these guides:
1. **README.md** - Full setup guide
2. **FEATURES.md** - All features explained
3. **API_EXAMPLES.md** - API usage examples
4. **DATABASE_GUIDE.md** - Database details
5. **PROJECT_SUMMARY.md** - Complete overview

---

## 🚀 Deploy to Production

### Frontend (Vercel - Free)
```bash
npm run build
# Upload dist/ folder to Vercel
```

### Backend (Railway - Free tier)
```bash
# Push to GitHub
# Connect Railway to repo
# Set NEON_DATABASE env var
```

### Update Frontend API URL
In `src/utils/backend.js`:
```javascript
const BACKEND_URL = 'https://your-backend.up.railway.app/api'
```

---

## 💡 Pro Tips

1. **Use Demo Address**: Click "Use Demo" to test quickly
2. **Check Console**: Browser console shows API calls
3. **Watch Logs**: Server logs show database queries
4. **Explore Code**: All code is well-commented
5. **Experiment**: Break things and learn!

---

## 🎉 You're All Set!

Your professional Alkanes Explorer is:
- ✅ Fully functional
- ✅ Database integrated
- ✅ Production ready
- ✅ Well documented
- ✅ Easy to customize

### Start Now:
```bash
npm run dev:full
```

Then visit: **http://localhost:5173**

---

**Happy Exploring! 🚀**

Questions? Check the documentation or server logs!

