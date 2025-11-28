import { defineAsyncComponent } from 'vue'

export const DailyCardsModal = defineAsyncComponent(
  () => import('./components/DailyCardsModal/index.vue'),
)
export const CrateModal = defineAsyncComponent(() => import('./components/CrateModal/index.vue'))
export const CratesInfoModal = defineAsyncComponent(
  () => import('./components/CratesInfoModal/index.vue'),
)
export const BonusesTasks = defineAsyncComponent(
  () => import('./components/BonusesTasks/index.vue'),
)
export const BonusesAirdrops = defineAsyncComponent(
  () => import('./components/BonusesAirdrops/index.vue'),
)
export const BonusesDailyCards = defineAsyncComponent(
  () => import('./components/BonusesDailyCards/index.vue'),
)
export const DailyCardsCaseItem = defineAsyncComponent(
  () => import('./components/DailyCardsModal/ui/DailyCardsCaseItem/index.vue'),
)
export const DailyBonusStreakItem = defineAsyncComponent(
  () => import('./components/DailyCardsModal/ui/DailyBonusStreakItem/index.vue'),
)
export const DailyBonusGuaranteedPrizes = defineAsyncComponent(
  () => import('./components/DailyCardsModal/ui/DailyBonusGuaranteedPrizes/index.vue'),
)

export { bonusesRoutes } from './routes.ts'
export { bonusesApi } from './api'

export * from './types.ts'
