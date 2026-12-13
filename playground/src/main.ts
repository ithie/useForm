import { createApp } from 'vue'
import App from './App.vue'

async function bootstrapApp() {
  const app = createApp(App)

  app.mount('#app')
}

bootstrapApp()
