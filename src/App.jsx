import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Menu, X, Activity, Wallet, Users, TrendingUp, ArrowLeftRight, Database, Droplet, Heart, Eye, GitCompare, Calculator, PieChart, Coins, Bell, Trophy, Search } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Pools from './pages/Pools'
import AddressExplorer from './pages/AddressExplorer'
import SwapFinder from './pages/SwapFinder'
import Holders from './pages/Holders'
import TradingView from './pages/TradingView'
import Analytics from './pages/Analytics'
import Favorites from './pages/Favorites'
import Watchlist from './pages/Watchlist'
import ApiTest from './pages/ApiTest'
import AlkaneKeys from './pages/AlkaneKeys'
import PoolComparison from './pages/PoolComparison'
import LiquidityCalculator from './pages/LiquidityCalculator'
import Portfolio from './pages/Portfolio'
import TokenExplorer from './pages/TokenExplorer'
import PriceAlertsManager from './pages/PriceAlertsManager'
import Leaderboard from './pages/Leaderboard'
import GlobalSearchModal from './components/GlobalSearchModal'
import KeyboardShortcuts from './components/KeyboardShortcuts'
import SettingsPanel from './components/SettingsPanel'
import QuickStatsWidget from './components/QuickStatsWidget'
import PriceTicker from './components/PriceTicker'
import { useGlobalSearch } from './contexts/GlobalSearchContext'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Activity },
  { name: 'Pools', href: '/pools', icon: Droplet },
  { name: 'Trading', href: '/trading', icon: TrendingUp },
  { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  { name: 'Token Explorer', href: '/tokens', icon: Coins },
  { name: 'Pool Comparison', href: '/compare', icon: GitCompare },
  { name: 'Portfolio', href: '/portfolio', icon: PieChart },
  { name: 'LP Calculator', href: '/calculator', icon: Calculator },
  { name: 'Price Alerts', href: '/alerts', icon: Bell },
  { name: 'Swap Finder', href: '/swap', icon: ArrowLeftRight },
  { name: 'Address Explorer', href: '/address', icon: Wallet },
  { name: 'Holders', href: '/holders', icon: Users },
  { name: 'Alkane Keys', href: '/keys', icon: Database },
  { name: 'Favorites', href: '/favorites', icon: Heart },
  { name: 'Watchlist', href: '/watchlist', icon: Eye },
  { name: 'Analytics', href: '/analytics', icon: Database },
]

function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const location = useLocation()

  const isActive = (href) => {
    if (href === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(href)
  }

  return (
    <>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/95 backdrop-blur-md border-r border-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800">
            <Link to="/" className="flex items-center space-x-3" onClick={() => setSidebarOpen(false)}>
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-lg pulse-glow">
                <Droplet className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                Alkanes
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                    active
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <item.icon className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* Footer Info */}
          <div className="p-4 border-t border-slate-800">
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-medium text-slate-300">Powered by</p>
              <p>Alkanode API</p>
              <p>Neon PostgreSQL</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  )
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { setIsOpen: setSearchOpen } = useGlobalSearch()

  return (
    <>
      <div className="min-h-screen flex">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:ml-64">
          {/* Price Ticker (Desktop) */}
          <div className="hidden lg:block sticky top-0 z-30">
            <PriceTicker />
          </div>

          {/* Top Bar (Mobile) */}
          <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 lg:hidden">
            <div className="flex items-center justify-between h-16 px-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="text-slate-300 hover:text-white p-2"
              >
                <Menu className="w-6 h-6" />
              </button>
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                  <Droplet className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                  Alkanes Explorer
                </span>
              </Link>
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-slate-300 hover:text-white"
              >
                <Search className="w-6 h-6" />
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl w-full mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pools" element={<Pools />} />
              <Route path="/trading" element={<TradingView />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/tokens" element={<TokenExplorer />} />
              <Route path="/compare" element={<PoolComparison />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/calculator" element={<LiquidityCalculator />} />
              <Route path="/alerts" element={<PriceAlertsManager />} />
              <Route path="/swap" element={<SwapFinder />} />
              <Route path="/address" element={<AddressExplorer />} />
              <Route path="/holders" element={<Holders />} />
              <Route path="/keys" element={<AlkaneKeys />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/api-test" element={<ApiTest />} />
            </Routes>
          </main>

          {/* Footer */}
          <footer className="mt-auto border-t border-slate-800 bg-slate-900/50">
            <div className="px-4 sm:px-6 lg:px-8 py-6">
              <div className="text-center text-slate-400">
                <p className="text-sm">
                  © 2025 Alkanes Explorer. Professional DeFi Analytics Platform.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Global Components */}
      <GlobalSearchModal />
      <KeyboardShortcuts />
      <SettingsPanel />
      <QuickStatsWidget />
    </>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App

