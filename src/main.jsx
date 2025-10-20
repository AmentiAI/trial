import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './contexts/ThemeContext'
import { ToastProvider } from './contexts/ToastContext'
import { GlobalSearchProvider } from './contexts/GlobalSearchContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <GlobalSearchProvider>
          <App />
        </GlobalSearchProvider>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

