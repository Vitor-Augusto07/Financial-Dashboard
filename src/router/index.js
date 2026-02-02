import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import MonthDetails from '@/views/MonthDetails.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/detalhes/:mesAno',
    name: 'Details',
    component: MonthDetails
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
