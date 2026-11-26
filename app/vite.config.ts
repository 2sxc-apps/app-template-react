import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig(({ mode }) => ({
  // relative asset paths (./assets/...) so React.cs can rewrite them to the edition folder
  base: './',
  plugins: [
    react(),
    mode === 'ssl' && basicSsl(),
  ],
  server: {
    port: 5173,
    strictPort: true,
    // the app is loaded from the 2sxc site (other origin), so the dev server must allow CORS
    cors: true,
    // make assets (images, css url()) load from the dev server instead of the 2sxc site
    origin: `${mode === 'ssl' ? 'https' : 'http'}://localhost:5173`,
    // the project lives on a network drive (SMB) where native fs.watch fails ("UNKNOWN: unknown error, watch")
    // polling works everywhere; node_modules and .git are ignored by Vite's watcher anyway
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
}))
