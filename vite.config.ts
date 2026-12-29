import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The 3D code loads lazily, so Vite would otherwise find these late and re-bundle mid-visit.
  optimizeDeps: {
    include: [
      'three',
      'three/addons/loaders/GLTFLoader.js',
      'three/addons/libs/meshopt_decoder.module.js',
      'three/addons/geometries/RoundedBoxGeometry.js',
      '@react-three/fiber',
    ],
  },
})
