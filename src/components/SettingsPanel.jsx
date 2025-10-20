import React, { useState } from 'react'
import { Settings, X, Palette, Type, Layout, Bell, Volume2 } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

export default function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const { currentTheme, changeTheme, fontSize, changeFontSize, compactMode, toggleCompactMode, availableThemes } = useTheme()
  const [soundEnabled, setSoundEnabled] = useState(localStorage.getItem('alkanes-sound') === 'true')
  const [notificationsEnabled, setNotificationsEnabled] = useState(localStorage.getItem('alkanes-notifications') !== 'false')

  const handleSoundToggle = () => {
    const newValue = !soundEnabled
    setSoundEnabled(newValue)
    localStorage.setItem('alkanes-sound', newValue)
  }

  const handleNotificationsToggle = () => {
    const newValue = !notificationsEnabled
    setNotificationsEnabled(newValue)
    localStorage.setItem('alkanes-notifications', newValue)
  }

  return (
    <>
      {/* Settings Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-30 bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-lg shadow-lg transition-all"
        title="Settings"
      >
        <Settings className="w-5 h-5" />
      </button>

      {/* Settings Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          
          <div className="relative bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl animate-scaleIn">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <div className="flex items-center space-x-3">
                <Settings className="w-6 h-6 text-primary-400" />
                <h2 className="text-2xl font-bold">Settings</h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 max-h-96 overflow-y-auto">
              {/* Theme Selection */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <Palette className="w-5 h-5 text-primary-400" />
                  <h3 className="text-lg font-semibold">Theme</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {availableThemes.map((theme) => (
                    <button
                      key={theme}
                      onClick={() => changeTheme(theme)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        currentTheme === theme
                          ? 'border-primary-500 bg-primary-500/10'
                          : 'border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-sm font-medium capitalize">{theme}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <Type className="w-5 h-5 text-primary-400" />
                  <h3 className="text-lg font-semibold">Font Size</h3>
                </div>
                <div className="flex space-x-3">
                  {['small', 'normal', 'large'].map((size) => (
                    <button
                      key={size}
                      onClick={() => changeFontSize(size)}
                      className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                        fontSize === size
                          ? 'border-primary-500 bg-primary-500/10'
                          : 'border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-sm font-medium capitalize">{size}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Layout */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <Layout className="w-5 h-5 text-primary-400" />
                  <h3 className="text-lg font-semibold">Layout</h3>
                </div>
                <label className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg cursor-pointer">
                  <span>Compact Mode</span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={compactMode}
                      onChange={toggleCompactMode}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-colors ${compactMode ? 'bg-primary-500' : 'bg-slate-700'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full m-0.5 transition-transform ${compactMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </div>
                </label>
              </div>

              {/* Notifications */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <Bell className="w-5 h-5 text-primary-400" />
                  <h3 className="text-lg font-semibold">Notifications</h3>
                </div>
                <label className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg cursor-pointer">
                  <span>Enable Notifications</span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={notificationsEnabled}
                      onChange={handleNotificationsToggle}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-colors ${notificationsEnabled ? 'bg-primary-500' : 'bg-slate-700'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full m-0.5 transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </div>
                </label>
              </div>

              {/* Sound */}
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <Volume2 className="w-5 h-5 text-primary-400" />
                  <h3 className="text-lg font-semibold">Sound</h3>
                </div>
                <label className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg cursor-pointer">
                  <span>Enable Sound Alerts</span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={handleSoundToggle}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-colors ${soundEnabled ? 'bg-primary-500' : 'bg-slate-700'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full m-0.5 transition-transform ${soundEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-slate-700">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full btn-primary"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

