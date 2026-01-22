import { createApp } from 'vue'
import { Quasar } from 'quasar'

// CSS global (equivalente a tu ./styles/index.css)
import './styles/index.css'

// Estilos base de Quasar (si tu setup no los incluye automáticamente)
import 'quasar/src/css/index.sass'

// App Vue (App.vue, no App.tsx)
import App from './app/App.vue'

createApp(App)
  .use(Quasar, {
    plugins: {} // agrega aquí Notify/Dialog/Loading si los usas
  })
  .mount('#root') // 👈 se mantiene #root para ser 1:1 con tu main.tsx
