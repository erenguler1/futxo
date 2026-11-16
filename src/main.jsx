import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    let reloadedForControllerChange = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadedForControllerChange) return
      reloadedForControllerChange = true
      window.location.reload()
    })

    navigator.serviceWorker.register('/sw.js?v=12')
      .then((registration) => registration.update())
      .catch((error) => {
        console.warn('XOX FOOTBALL offline support could not be enabled.', error)
      })
  })
}
