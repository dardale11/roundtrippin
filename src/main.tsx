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
import { joinTrip, startSync } from './data/sync'

/* A shared link carries the trip id: /?trip=<id>. Joining replaces whatever is
   on this device, so it happens before the first render rather than under it. */
async function boot() {
  const params = new URLSearchParams(window.location.search)
  const invited = params.get('trip')

  if (invited) {
    try {
      await joinTrip(invited)
    } catch {
      // Fall through to whatever is local; the UI reports the sync state.
    }
    params.delete('trip')
    const rest = params.toString()
    window.history.replaceState({}, '', window.location.pathname + (rest ? `?${rest}` : ''))
  }

  // Nothing is created here. An empty device gets the welcome screen and
  // decides for itself whether it wants a real trip or the example.
  startSync()
}

void boot().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {/* Served from /<repo>/ on GitHub Pages, from / anywhere else. */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})
