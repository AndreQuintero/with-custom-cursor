import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), dts({ tsconfigPath: 'tsconfig.app.json' })],
   build: {
    lib: {
      entry: 'src/index.tsx',
      fileName: (format) => `index.${format}.js`,
      formats: ['es'],
    },
    rollupOptions: {
      // react/jsx-runtime is a separate import id: without it here, React's JSX code gets bundled in
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
  },
})
