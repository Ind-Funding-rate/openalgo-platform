import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
      },
      '/auth': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            // Core React + anything that touches React APIs at module-load time
            // (recharts/d3 call React.forwardRef as soon as they're evaluated,
            // so they MUST live in the same chunk as react/react-dom to avoid
            // a load-order race condition that leaves React undefined).
            if (
              id.includes('/react-dom/') ||
              id.includes('/react/') ||
              id.includes('/scheduler/') ||
              id.includes('recharts') ||
              id.includes('d3-') ||
              id.includes('react-is')
            ) {
              return 'vendor-react'
            }
            // Router
            if (id.includes('react-router')) {
              return 'vendor-router'
            }
            // Radix UI primitives
            if (id.includes('@radix-ui')) {
              return 'vendor-radix'
            }
            // Icons - frequently updated
            if (id.includes('lucide-react')) {
              return 'vendor-icons'
            }
            // Syntax highlighting - only needed on code pages
            if (id.includes('react-syntax-highlighter') || id.includes('prismjs') || id.includes('refractor')) {
              return 'vendor-syntax'
            }
          }
        },
      },
    },
  },
})
