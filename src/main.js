import { createApp } from 'vue'
import { inject } from '@vercel/analytics'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')

if (import.meta.env.PROD) {
  inject()
}
