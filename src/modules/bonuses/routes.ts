import type { RouteRecordRaw } from 'vue-router'

export const bonusesRoutes: RouteRecordRaw[] = [
  {
    path: '/bonuses',
    name: 'bonuses',
    component: () => import('@/core/pages/BonusesPage/index.vue'),
    meta: {
      title: 'Bonuses',
      requiresAuth: true,
    },
  },
]
