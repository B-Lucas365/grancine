import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

export default defineConfig(({ mode }) => {
  // Sem o prefixo VITE_, o token não é exposto ao bundle do navegador.
  const token = loadEnv(mode, process.cwd(), '').TMDB_TOKEN ?? ''
  const isV3Key = token.length > 0 && token.length < 40

  const tmdbProxy: ProxyOptions = {
    target: 'https://api.themoviedb.org',
    changeOrigin: true,
    rewrite: (path) => {
      const p = path.replace(/^\/api\/tmdb/, '/3')
      return isV3Key ? `${p}${p.includes('?') ? '&' : '?'}api_key=${token}` : p
    },
    headers: token && !isV3Key ? { Authorization: `Bearer ${token}` } : {},
  }

  // Imagens do TMDB pela mesma origem: a tela 3D (WebGL) precisa de CORS, que o CDN nem sempre envia.
  const imgProxy: ProxyOptions = { target: 'https://image.tmdb.org', changeOrigin: true, rewrite: (p) => p.replace(/^\/tmdb-img/, '') }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy: { '/api/tmdb': tmdbProxy, '/tmdb-img': imgProxy } },
    preview: { proxy: { '/api/tmdb': tmdbProxy, '/tmdb-img': imgProxy } },
    build: { chunkSizeWarningLimit: 1100 },
  }
})
