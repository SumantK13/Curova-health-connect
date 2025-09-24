import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './test-firebase.js' // Load Firestore test functions
import { registerSW } from 'virtual:pwa-register'

// Render React app first
const root = createRoot(document.getElementById('root'))
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register PWA service worker after React renders
const updateSW = registerSW({
  immediate: true,
  onRegistered(r) {
    console.log('✅ Registration success:', r)
  },
  onRegisterError(error) {
    console.error('❌ Registration error:', error)
  },
  onNeedRefresh() {
    console.log('🔄 Update available (auto-refresh)')
    updateSW(true)
  },
  onOfflineReady() {
    console.log('📱 Offline ready')
  }
})

// PWA Install Event Listener
let deferredPrompt
window.addEventListener('beforeinstallprompt', (e) => {
  console.log('💾 PWA Install prompt triggered')
  e.preventDefault()
  deferredPrompt = e
  
  // Show install button or notification
  console.log('📲 PWA can be installed - show install button')
})

window.addEventListener('appinstalled', () => {
  console.log('✅ PWA was successfully installed!')
  deferredPrompt = null
})

// Offline/Online Status Logging
window.addEventListener('online', () => {
  console.log('🌐 App is back online')
})

window.addEventListener('offline', () => {
  console.log('📴 App is now offline - using cached resources')
})

// Log initial connection status
console.log('🔌 Initial connection status:', navigator.onLine ? 'Online' : 'Offline')
