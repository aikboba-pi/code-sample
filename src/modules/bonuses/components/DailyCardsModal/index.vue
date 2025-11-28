<template>
  <VueFinalModal
    v-bind="modalOptions"
    class="daily-cards-modal cl-modal flex items-start md:items-center md:justify-center"
    transition="vfm-fade"
    overlay-transition="vfm-fade"
  >
    <div class="daily-cards-modal--inner cl-modal--inner">
      <h1 class="cl-modal--title cl-modal--container"> Open your daily card </h1>

      <section class="daily-cards-modal--rewards cl-modal--container">
        <div class="cl-modal--section-header">
          <div>
            <h2 class="cl-modal--section-title">Возможные награды</h2>
            <span class="cl-modal--section-text"> Карты и попытки обновляются ежедневно </span>
          </div>

          <div class="daily-cards-modal--rewards-labels">
            <div class="section-label">
              Without skipping: {{ dailyBonusInfo.dailyStreak.dailyProgressID }} days
            </div>
            <div class="section-label">
              Attempts: {{ dailyBonusInfo.tryCount }}/{{ dailyBonusInfo.maxTryCount }}
            </div>
          </div>
        </div>

        <div
          class="daily-cards-modal--rewards-list"
          :class="{ 'daily-cards-modal--rewards-list__claimed-day': isRewardListClaimed }"
        >
          <Suspense>
            <daily-cards-case-item
              v-for="caseItem in dailyBonusInfo.caseData"
              :key="caseItem.id"
              :case-item="caseItem"
              :is-flipped="caseItem.id === flippedCaseItemId"
              class="daily-cards-modal--rewards-list-item"
              @flip="caseItemFlipHandler"
            />

            <template #fallback>
              <daily-cards-case-items-skeleton />
            </template>
          </Suspense>

          <div
            v-if="isRewardListClaimed && dailyBonusInfo.resetIn"
            class="daily-cards-modal--rewards-list-overlay"
          >
            <div class="daily-cards-modal--rewards-list-timer">
              <AppIcon name="clock" class="daily-cards-modal--rewards-list-timer-icon" />
              <TimerCountdown
                :date="dailyBonusInfo.resetIn"
                type="default"
                class="daily-cards-modal--rewards-list-timer-clock"
              />
            </div>
          </div>
        </div>
      </section>

      <Suspense>
        <daily-bonus-guaranteed-prizes
          :daily-bonus-info="dailyBonusInfo"
          :data="streakList"
          :current-wagered="dailyBonusCurrentWagered"
          :is-loading="isDailyBonusStreakListLoading"
          :can-claim-day="prizeCanClaimDay"
          :is-claimed-day="prizeClaimedDay"
          :is-claim-in-progress="isPrizeClaimInProgress"
          @claim="prizeClaimHandler"
        />

        <template #fallback>
          <daily-bonus-guaranteed-prizes-skeleton />
        </template>
      </Suspense>

      <AppIcon name="close" class="cl-modal--close-btn" :size="16" @click="emit('close')" />
    </div>
  </VueFinalModal>
</template>

<script setup lang="ts">
  import { VueFinalModal } from 'vue-final-modal'
  import { modalOptions } from '@/core/config/modal.ts'
  import { AppIcon } from '@/core/components'
  import {
    type TDailyBonusInfoResponse,
    DailyCardsCaseItem,
    DailyBonusGuaranteedPrizes,
    bonusesApi,
    type TDailyBonusInfoCaseResponse,
    type TDailyBonusStreakItemResponse,
    type TDailyBonusWageredResponse,
  } from '@/core/modules/bonuses'
  import { computed, onMounted, ref } from 'vue'
  import TimerCountdown from '@/core/components/TimerCountdown.vue'
  import DailyBonusGuaranteedPrizesSkeleton from './ui/DailyBonusGuaranteedPrizes/DailyBonusGuaranteedPrizesSkeleton.vue'
  import DailyCardsCaseItemsSkeleton from './ui/DailyCardsCaseItem/DailyCardsCaseItemsSkeleton.vue'

  const props = defineProps<{
    dailyBonusInfo: TDailyBonusInfoResponse
    streakList: TDailyBonusStreakItemResponse[]
  }>()

  // Emits
  const emit = defineEmits<{
    close: []
  }>()

  const prizeCanClaimDay = ref<number>(-1)
  const prizeClaimedDay = ref<number>(-1)
  const isPrizeClaimInProgress = ref<boolean>(false)
  const flippedCaseItemId = ref<number | null>(null)
  const dailyBonusCurrentWagered = ref<TDailyBonusWageredResponse | null>(null)
  const isDailyBonusStreakListLoading = ref<boolean>(true)

  const isRewardListClaimed = computed(
    () =>
      prizeClaimedDay.value === props.dailyBonusInfo.dailyStreak.dailyProgressID ||
      props.dailyBonusInfo.dailyStreak.isClaimed,
  )

  const caseItemFlipHandler = (item: TDailyBonusInfoCaseResponse) => {
    bonusesApi.sendDailyBonusCardClaim(item.id).then(response => {
      if (response.status === 'success') {
        flippedCaseItemId.value = item.id
        prizeCanClaimDay.value = props.dailyBonusInfo.dailyStreak.dailyProgressID
      }
    })
  }

  const prizeClaimHandler = () => {
    isPrizeClaimInProgress.value = true
    bonusesApi
      .sendDailyBonusStreakClaim()
      .then(response => {
        if (response.status === 'success') {
          prizeClaimedDay.value = props.dailyBonusInfo.dailyStreak.dailyProgressID
        }
      })
      .finally(() => (isPrizeClaimInProgress.value = false))
  }

  onMounted(() => {
    if (props.dailyBonusInfo.dailyStreak.dailyProgressID === 28) {
      return bonusesApi
        .getDailyBonusCurrentWagered()
        .then(response => (dailyBonusCurrentWagered.value = response?.data || null))
        .finally(() => (isDailyBonusStreakListLoading.value = false))
    } else {
      isDailyBonusStreakListLoading.value = false
    }
  })
</script>

<style lang="scss" scoped src="./DailyCardsModal.scss"></style>
