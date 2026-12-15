import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
// The Android app serves files from the root of the bundled assets, so it needs
// relative paths; GitHub Pages serves the site under /ecb-scores/.
export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  base: mode === 'android' ? './' : '/ecb-scores/'
}))
