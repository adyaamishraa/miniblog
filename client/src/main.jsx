import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

//wrapping order important hai. andar se bahar.
//AuthProvider upar h taki app ke andar data access ho sake.
//BrowserRouter second h taki routing ache se ho aur data sahi jagah jaye.

//we can also wrap it otherwise but this is the most common way to do it. other way is not the conventional way.