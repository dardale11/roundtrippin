import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync } from 'node:fs'

// `npm run dev:https` serves over a self-signed cert, which is what a phone on
// the LAN needs before it will register the service worker or offer to install
// the app. Plain `npm run dev` stays on http.
const https = process.env.RT_HTTPS === '1'

// GitHub Pages serves a project site from /<repo>/, so the built app needs that
// prefix. Overridable for any other host: RT_BASE=/ npm run build.
const BASE = process.env.RT_BASE ?? '/roundtrippin/'

/* Pages has no SPA rewrite rule — it serves 404.html for any path it cannot
   find on disk. Shipping the app as 404.html too means a deep link like
   /roundtrippin/timeline boots the app instead of showing a 404 page. */
function spaFallback(): Plugin {
  return {
    name: 'rt-spa-fallback',
    apply: 'build',
    closeBundle() {
      copyFileSync('dist/index.html', 'dist/404.html')
    },
  }
}

export default defineConfig(({ command }) => {
  const base = command === 'build' ? BASE : '/'

  return {
    base,
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    plugins: [
      react(),
      ...(https ? [basicSsl()] : []),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon-192.png',
          'icon-512.png',
          'apple-touch-icon.png',
          'favicon.png',
        ],
        workbox: {
          // Self-hosted fonts are part of the shell: a cold launch in airplane
          // mode must render in Caprasimo/Figtree, not a fallback face.
          globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
          navigateFallback: `${base}index.html`,
        },
        manifest: {
          name: "RoundTrippin'",
          short_name: 'RoundTrippin',
          description: 'One trip, two lists, everything you need in your pocket.',
          // Relative so the installed app opens under whatever prefix it is served from.
          start_url: '.',
          scope: base,
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#f9f4ed',
          theme_color: '#f9f4ed',
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
      spaFallback(),
    ],
    server: { host: true },
  }
})
