import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
const empty = fileURLToPath(new URL('./src/empty.ts', import.meta.url))
export default defineConfig({
  base: './',
  plugins: [react()],
  // jsPDF 的 HTML 渲染可选依赖用不到（报告在 Canvas 上排版），剔除以减小体积
  resolve: { alias: { html2canvas: empty, dompurify: empty, canvg: empty } },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000, rollupOptions: { output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } },
})
