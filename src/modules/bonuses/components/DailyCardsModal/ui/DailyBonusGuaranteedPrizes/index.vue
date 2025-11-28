<template>
  <section class="daily-bonus-guaranteed-prizes">
    <div class="cl-modal--section-header cl-modal--container">
      <div>
        <h2 class="cl-modal--section-title">Guaranteed prizes</h2>
        <span class="cl-modal--section-text"> Description </span>
      </div>

      <div class="daily-bonus-guaranteed-prizes--buttons">
        <button
          class="daily-bonus-guaranteed-prizes--button daily-bonus-guaranteed-prizes--button-prev"
          :disabled="!canSlidePrev"
          @click="slidePrev"
        >
          <AppIcon name="arrow" class="daily-bonus-guaranteed-prizes--button-icon" :size="8" />
        </button>
        <button
          class="daily-bonus-guaranteed-prizes--button daily-bonus-guaranteed-prizes--button-next"
          :disabled="!canSlideNext"
          @click="slideNext"
        >
          <AppIcon name="arrow" class="daily-bonus-guaranteed-prizes--button-icon" :size="8" />
        </button>
      </div>
    </div>

    <div class="daily-bonus-guaranteed-prizes--cards">
      <div v-if="data.length && !isLoading" class="daily-bonus-guaranteed-prizes--cards-list">
        <Swiper
          :slides-per-view="'auto'"
          :space-between="6"
          :centered-slides="false"
          @swiper="onSwiper"
          @slide-change="onSlideChange"
        >
          <SwiperSlide v-for="(streakItem, index) in data" :key="streakItem.id">
            <daily-bonus-streak-item
              :streak-item="streakItem"
              :daily-streak="dailyBonusInfo.dailyStreak"
              :is-last="index === data.length - 1"
              :current-wagered="currentWagered"
              :can-claim-day="canClaimDay"
              :is-claimed-day="isClaimedDay"
              :is-claim-in-progress="isClaimInProgress"
              @mounted="dailyBonusStreakItemMountedCount++"
              @claim="emit('claim')"
            />
          </SwiperSlide>
        </Swiper>
      </div>

      <daily-bonus-guaranteed-prizes-skeleton v-if="isLoading" />
    </div>
  </section>
</template>

<script setup lang="ts">
  import { AppIcon } from '@/core/components'
  import { Swiper, SwiperSlide } from 'swiper/vue'
  import {
    DailyBonusStreakItem,
    type TDailyBonusInfoResponse,
    type TDailyBonusStreakItemResponse,
    type TDailyBonusWageredResponse,
  } from '@/core/modules/bonuses'
  import type { Swiper as SwiperType } from 'swiper'
  import { useWindowSize } from '@vueuse/core'
  import { ref, watch } from 'vue'
  import DailyBonusGuaranteedPrizesSkeleton from '@/core/modules/bonuses/components/DailyCardsModal/ui/DailyBonusGuaranteedPrizes/DailyBonusGuaranteedPrizesSkeleton.vue'

  const props = defineProps<{
    dailyBonusInfo: TDailyBonusInfoResponse
    data: TDailyBonusStreakItemResponse[]
    currentWagered: TDailyBonusWageredResponse | null
    isLoading?: boolean
    canClaimDay: number
    isClaimedDay: number
    isClaimInProgress: boolean
  }>()

  // Emits
  const emit = defineEmits<{
    claim: []
  }>()

  const { width: windowWidth } = useWindowSize()

  const swiperInstance = ref<SwiperType | null>(null)
  const canSlidePrev = ref<boolean>(false)
  const canSlideNext = ref<boolean>(false)

  /** Счетчик смонтированных компонентов DailyBonusStreakItem */
  const dailyBonusStreakItemMountedCount = ref<number>(0)

  const onSwiper = (swiper: SwiperType): void => {
    swiperInstance.value = swiper
    updateNavigationState(swiper)
  }

  const onSlideChange = (swiper: SwiperType): void => {
    updateNavigationState(swiper)
  }

  const updateNavigationState = (swiper: SwiperType): void => {
    canSlidePrev.value = !swiper.isBeginning
    canSlideNext.value = !swiper.isEnd
  }

  const slidePrev = () => {
    if (swiperInstance.value) {
      swiperInstance.value.slidePrev()
    }
  }

  const slideNext = () => {
    if (swiperInstance.value) {
      swiperInstance.value.slideNext()
    }
  }

  const updateNavigationStateHandler = async () => {
    if (swiperInstance.value) {
      setTimeout(() => {
        updateNavigationState(swiperInstance.value!)
      }, 300)
    }
  }

  watch(windowWidth, updateNavigationStateHandler)

  /** Если изменились входные данные, сбрасываем счетчик монтирования */
  watch(
    () => props.data,
    () => {
      dailyBonusStreakItemMountedCount.value = 0
    },
    { immediate: true },
  )

  /** Как только смонтированлись все элементы, можно проверить статусы кнопок и пр. элементов слайдера,
   * зависящих от кол-ва элементов */
  watch(
    dailyBonusStreakItemMountedCount,
    currentValue => {
      if (currentValue === props.data.length) {
        updateNavigationStateHandler()
      }
    },
    { immediate: true },
  )
</script>

<style lang="scss" src="./DailyBonusGuaranteedPrizes.scss"></style>
