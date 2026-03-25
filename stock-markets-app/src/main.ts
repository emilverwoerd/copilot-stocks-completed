import { createApp } from 'vue'
import { createPinia } from 'pinia'
import VChart from 'vue-echarts'
import './assets/tailwind.css'
import App from './App.vue'

createApp(App).use(createPinia()).component('VChart', VChart).mount('#app')
