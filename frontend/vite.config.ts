import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // /api로 시작하는 요청은 백엔드 서버로 넘겨요
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
