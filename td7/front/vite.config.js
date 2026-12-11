import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
    devtools: {
        // Remove this `apply` property to enable devtools for build as well
        apply: 'serve',
    },
    server: {
        watch: {
            usePolling: true,
        },
        port: 79,
        proxy : {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                secure: false,
            }
        }
    }, plugins: [react()],
})
