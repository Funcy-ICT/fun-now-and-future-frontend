import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'API_PROXY_TARGET')
  const target = env.API_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      // サイネージ API は CORS 非対応なので、ブラウザからは同じオリジンで呼ぶ。
      // Cloud Run の転送先に合わせて Host ヘッダーも変更する。
      proxy: {
        '/getCongestion': { target, changeOrigin: true },
        '/getCongestionHistory': { target, changeOrigin: true },
        '/health': { target, changeOrigin: true },
        '/signage': { target, changeOrigin: true },
        '/receiveSensorData': { target, changeOrigin: true },
      },
    },
  }
})
