import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Self-hosted so a cold launch in airplane mode still renders in the real faces.
import '@fontsource/caprasimo/400.css'
import '@fontsource/figtree/400.css'
import '@fontsource/figtree/600.css'
import '@fontsource/figtree/700.css'
import '@fontsource/figtree/800.css'
import '@fontsource/figtree/900.css'

import './styles/tokens.css'
import './styles/base.css'
import './styles/app.css'

import { App } from './App'
import { ensureSeeded } from './data/db'

void ensureSeeded().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {/* Served from /<repo>/ on GitHub Pages, from / anywhere else. */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})
