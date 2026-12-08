import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// Never ship an empty `dist/uploads` folder that could overwrite live server uploads on deploy
function excludeUploadsFromDist() {
  return {
    name: 'exclude-uploads-from-dist',
    closeBundle() {
      const distUploads = path.resolve(process.cwd(), 'dist', 'uploads')
      if (fs.existsSync(distUploads)) {
        fs.rmSync(distUploads, { recursive: true, force: true })
      }
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), excludeUploadsFromDist()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'https://dev.jerushdentoface.com',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'https://dev.jerushdentoface.com',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
