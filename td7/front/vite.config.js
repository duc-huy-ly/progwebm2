import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
    devtools: {
        // Remove this `apply` property to enable devtools for build as well
        apply: 'serve',
    },
    server: {
        host: '0.0.0.0',
        watch: {
            usePolling: true,
        },
        port: 5173,
        proxy : {
            '/api': {
                target: 'http://api:80',
            }
        }
    }, plugins: [react()],
})
