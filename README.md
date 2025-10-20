# Alkanes Explorer

A professional, feature-rich web application for exploring and analyzing the Alkanes network. Built with React, Vite, and TailwindCSS, this platform provides comprehensive tools for tracking pools, trades, holders, and more.

## Features

### 🎯 Core Features

- **Dashboard**: Real-time overview of network statistics, top pools, and key metrics
- **Pool Explorer**: Browse and analyze all available liquidity pools with detailed metrics
- **Trading View**: Interactive charts with candlestick data, volume analysis, and recent trades
- **Swap Finder**: Find optimal swap paths and MEV opportunities
- **Address Explorer**: Check balances and outpoints for any Bitcoin address
- **Holders Analysis**: View token distribution and top holders with visualization
- **Analytics Dashboard**: Comprehensive network insights with multiple data visualizations

### 🎨 Design Features

- Modern, responsive UI with gradient backgrounds
- Dark theme optimized for extended use
- Smooth animations and transitions
- Professional data visualizations with Recharts
- Mobile-friendly navigation
- Custom scrollbars and loading states

### 🚀 Technical Features

- Built with React 18 and Vite for fast performance
- TailwindCSS for utility-first styling
- React Router for seamless navigation
- Lucide React for beautiful icons
- Recharts for interactive data visualization
- Full API integration with Alkanode

## API Endpoints

The application integrates with the following Alkanode API endpoints:

### Essentials API
- `essentials.get_address_balances` - Get token balances for an address
- `essentials.get_holders` - Retrieve holders of an alkane
- `essentials.get_keys` - Get keys for an alkane
- `essentials.get_outpoint_balances` - Get balances for a specific outpoint
- `essentials.get_address_outpoints` - Get all outpoints for an address
- `essentials.ping` - Check API status

### AMM Data API
- `ammdata.get_candles` - Retrieve candlestick data for pools
- `ammdata.get_trades` - Get recent trades
- `ammdata.get_pools` - List all available pools
- `ammdata.find_best_swap_path` - Find optimal swap routes
- `ammdata.get_best_mev_swap` - Discover MEV opportunities
- `ammdata.ping` - Check AMM API status

## Installation

1. **Clone the repository** (or use this project)

2. **Install dependencies**:
```bash
npm install
```

3. **Start the development server**:
```bash
npm run dev
```

4. **Build for production**:
```bash
npm run build
```

5. **Preview production build**:
```bash
npm run preview
```

## Project Structure

```
alkanes-explorer/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── Pools.jsx          # Pool explorer
│   │   ├── TradingView.jsx    # Trading charts
│   │   ├── SwapFinder.jsx     # Swap path finder
│   │   ├── AddressExplorer.jsx # Address lookup
│   │   ├── Holders.jsx        # Token holders
│   │   └── Analytics.jsx      # Analytics dashboard
│   ├── utils/
│   │   └── api.js             # API integration layer
│   ├── App.jsx                # Main app component
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Usage Examples

### Check Address Balance
1. Navigate to "Address Explorer"
2. Enter a Bitcoin address (e.g., bc1phqvgwn7wn5e4s8g0999rtgafd07jpuuy59rkdrk4s5thw9jafkasg8umr8)
3. Click "Search Address" to view balances and outpoints

### View Pool Data
1. Go to "Pools" section
2. Browse available pools or search by ID
3. Click on any pool card for detailed information

### Find Swap Path
1. Navigate to "Swap Finder"
2. Enter token pairs (e.g., 2:111 → 2:222)
3. Set amount and max hops
4. Click "Find Swap Path" to see optimal route

### Analyze Holders
1. Go to "Holders" section
2. Enter an alkane ID (e.g., 2:68441)
3. View top holders and distribution chart

## Technologies Used

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Recharts** - Data visualization
- **Lucide React** - Icon library
- **Alkanode API** - Backend data source

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Fast initial load with Vite
- Code splitting with React Router
- Optimized bundle size
- Smooth 60fps animations
- Efficient API caching

## License

MIT License - Feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or questions, please open an issue on the repository.

---

Built with ❤️ for the Alkanes community

