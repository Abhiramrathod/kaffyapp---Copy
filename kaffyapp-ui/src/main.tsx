import React from 'react'
import ReactDOM from 'react-dom/client'
import { NotificationProvider } from './components/Notification'
import App from './App'
import './App.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <NotificationProvider>
      <App />
    </NotificationProvider>
  </React.StrictMode>,
)
