import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-300.css'
import '@fontsource/cormorant-garamond/latin-300-italic.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource-variable/manrope'
import './styles/index.css'
import './animations/gsap'
import App from './App'
import { usePreload } from './store/preload'
import { getDeviceTier } from './hooks/useDeviceTier'

const preload = usePreload.getState()
preload.setNeedsScene(window.location.pathname === '/' && getDeviceTier() !== 'static')
document.fonts.ready.then(() => usePreload.getState().complete('fonts'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
