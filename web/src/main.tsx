import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import App from './App.tsx'
import AuthCallback from './auth/AuthCallback.tsx'
import { ThemeProvider } from './theme/ThemeContext.tsx'

const root = createRoot(document.getElementById('root')!)

if (window.location.pathname === '/callback') {
  root.render(<AuthCallback />)
} else {
  root.render(
    <StrictMode>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </StrictMode>,
  )
}
