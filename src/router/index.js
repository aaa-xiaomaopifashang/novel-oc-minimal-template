import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/writer' },
    { path: '/writer', component: () => import('../views/writer/WriterIndex.vue') },
    { path: '/oc', redirect: '/oc/create' },
    { path: '/oc/create', component: () => import('../views/OCCreate.vue') },
    { path: '/oc/:id', component: () => import('../views/OCProfile.vue') },
    { path: '/plugins', component: () => import('../views/Plugins.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/writer' },
  ],
})