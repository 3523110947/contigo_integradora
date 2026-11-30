import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      devOptions: {
        enabled: true // Permite que el SW funcione en desarrollo (localhost)
      },
      manifest: {
        name: 'Contigo App',
        short_name: 'Contigo',
        description: 'PWA de ayuda inmediata y empoderamiento contra el ciberacoso.',
        theme_color: '#8B5CF6',
        background_color: '#F8F6FC',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'logo1.png', // Asegúrate de tener este logo en public/
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'logo2.png', // Asegúrate de tener este logo en public/
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        // 1. GUARDAR TODOS LOS ARCHIVOS ESTÁTICOS EN CACHÉ
        // Esto incluye HTML, CSS, JS, imágenes, fuentes y los archivos de React
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json}'],
        
        // 2. ASEGURAR QUE LAS RUTAS DE REACT FUNCIONEN SIN INTERNET
        // Si el usuario intenta ir a /formulario, /academia, etc., y no hay red,
        // el Service Worker le entregará el index.html desde el caché.
        navigateFallback: 'index.html',
        
        // 3. EVITAR QUE LAS LLAMADAS AL BACKEND SE CONFUNDAN CON RUTAS DE REACT
        navigateFallbackDenylist: [/^\/api\//],

        // 4. ESTRATEGIA DE CACHÉ PARA LAS RUTAS (Para máxima velocidad offline)
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'contigo-pages',
              networkTimeoutSeconds: 3, // Si no hay red, usa el caché en 3 seg
            },
          },
        ],
      }
    })
  ]
})