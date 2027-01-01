import { defineRouter } from '#q-app'
import { createRouter, createWebHashHistory } from 'vue-router'
import routes from './routes'

export default defineRouter(() => createRouter({
  routes,
  history: createWebHashHistory(),
  // Same page, other tab or record: stay where you are. New page: start at the top.
  scrollBehavior: (to, from, saved) => saved || (to.matched[1]?.path === from.matched[1]?.path && /map|lab|encyclopedia|discover|collection|quiz|history|festivals/.test(to.path) ? false : { top: 0 })
}))
