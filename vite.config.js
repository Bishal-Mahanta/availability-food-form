import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Replace YOUR_GITHUB_USERNAME with your GitHub username before deploying.
export default defineConfig({
  plugins: [react()],
  base: '/availability-food-form/',
})
