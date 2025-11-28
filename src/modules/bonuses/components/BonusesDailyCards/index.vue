<template>
  <section v-if="dailyBonusInfo" class="bonuses-daily-cards">
    <div class="flex flex-col">
      <div v-if="WEEKS.length" class="bonuses-daily-cards--streaks">
        <div class="bonuses-daily-cards--streaks-wrapper">
          <div
            v-for="cStreak in WEEKS"
            class="bonuses-daily-cards--streaks-item"
            :class="{
              'bonuses-daily-cards--streaks-item__current': cStreak === currentWeek,
              'bonuses-daily-cards--streaks-item__finished': cStreak < currentWeek,
              'bonuses-daily-cards--streaks-item__locked': cStreak > currentWeek,
            }"
          >
            <span>{{ cStreak }} streak</span>
            <AppIcon v-if="cStreak > currentWeek" name="lock-2" :size="12" />

            <div
              v-if="
                cStreak > currentWeek &&
                userStore.userData &&
                userStore.userData.myLVL < weekLevelMap[cStreak]
              "
              class="bonuses-daily-cards--streaks-item-tooltip"
            >
              [[Требуется <{{ weekLevelMap[cStreak] }} lvl]]
            </div>
          </div>
          <div class="bonuses-daily-cards--streaks-progress" :style="cardsStreaksProgressStyle" />
        </div>

        <div class="bonuses-daily-cards--streaks-label">
          <AppIcon name="small-fire" :size="16" :color="'#FFFFFF'" />
          <span class="bonuses-daily-cards--streaks-label-text">
            {{ dailyBonusInfo.dailyStreak.dailyProgressID }} days streak
          </span>
        </div>
      </div>

      <div class="bonuses-daily-cards--getting">
        <div class="bonuses-daily-cards--getting-content">
          <div class="bonuses-daily-cards--getting-label section-label">
            Without skipping: {{ dailyBonusInfo.dailyStreak.dailyProgressID }} day
            {{ dailyBonusInfo.dailyStreak.dailyProgressID > 1 && 's' }}
          </div>

          <div class="flex flex-col gap-[0.75rem]">
            <h1 class="bonuses-daily-cards--getting-title">Daily free cards</h1>
            <p class="bonuses-daily-cards--getting-text">
              Come in every day and try your luck for free<br />Top 1 of the week:
            </p>

            <ul class="bonuses-daily-cards--getting-list">
              <li
                v-for="caseData in caseDataList"
                :key="caseData.id"
                class="bonuses-daily-cards--getting-list-item"
              >
                <div
                  class="bonuses-daily-cards--getting-list-item-decor"
                  :style="{ backgroundColor: caseData.color }"
                />
                <cobalt-logo
                  class="bonuses-daily-cards--getting-list-item-logo"
                  :style="{ color: caseData.color }"
                  aria-hidden="true"
                />

                <div class="bonuses-daily-cards--getting-list-item-img-wrapper">
                  <img
                    :src="caseData.img"
                    :alt="caseData.name"
                    class="bonuses-daily-cards--getting-list-item-img"
                  />
                </div>
              </li>
            </ul>
          </div>
        </div>

        <button
          class="bonuses-daily-cards--getting-button cl-button cl-button--large-button cl-button--success-button"
          @click.prevent="openDailyCardsModalHandler"
        >
          Открыть
        </button>

        <AppIcon
          name="info"
          :size="24"
          color="rgba(96, 109, 142, 1)"
          class="cursor-pointer bonuses-daily-cards--getting-info-icon"
          @click="() => {}"
        />
      </div>
    </div>

    <div
      v-if="!isDailyBonusLiveWinLoading && dailyBonusLiveWin.length"
      class="bonuses-daily-cards--prises"
    >
      <div class="bonuses-daily-cards--prises-label">
        <span class="bonuses-daily-cards--prises-label-text">{{ $t('[[live]]') }}</span>
      </div>
      <div class="bonuses-daily-cards--prises-inner cl-native-scroll cl-native-scroll__horizontal">
        <div
          v-for="liveWin in dailyBonusLiveWin"
          :key="liveWin.id"
          class="bonuses-daily-cards--prises-item"
        >
          <div class="bonuses-daily-cards--prises-item-value sulphur-bg-after">
            <span>{{ convert(liveWin.winItem.price) }}</span>
          </div>
          <div class="bonuses-daily-cards--prises-item-name font-inter">{{ liveWin.userName }}</div>

          <img
            :src="liveWin.winItem.img"
            :alt="liveWin.winItem.name"
            class="bonuses-daily-cards--prises-item-image"
          />
        </div>
      </div>
    </div>
    <div v-if="isDailyBonusLiveWinLoading" class="bonuses-daily-cards--prises-skeleton">
      <Skeleton
        v-for="i in 5"
        :width="null"
        :height="null"
        class="bonuses-daily-cards--prises-skeleton-item"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
  import { AppIcon } from '@/core/components'
  import {
    computed,
    type CSSProperties,
    defineAsyncComponent,
    onMounted,
    ref,
    shallowRef,
  } from 'vue'
  import {
    bonusesApi,
    DailyCardsModal,
    type TDailyBonusInfoCaseResponse,
    type TDailyBonusInfoResponse,
    type TDailyBonusLiveWinResponse,
    type TDailyBonusStreakItemResponse,
  } from '@/core/modules/bonuses'
  import { convert } from '@/core/utils/currency'
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
  import { useUserStore } from '@/core/modules/user'

  const CobaltLogo = defineAsyncComponent(() => import('@/assets/backgrounds/cobalt-logo.svg'))

  const userStore = useUserStore()

  const WEEKS: number[] = Array.from({ length: 4 }).map((_, i) => i + 1)
  const DAYS_COUNT: number = WEEKS.length * 7

  const dailyBonusInfo = shallowRef<TDailyBonusInfoResponse | null>(null)
  const dailyBonusLiveWin = shallowRef<TDailyBonusLiveWinResponse[]>([])
  const dailyBonusStreakList = ref<TDailyBonusStreakItemResponse[]>([])
  const isDailyBonusInfoLoading = ref<boolean>(true)
  const isDailyBonusLiveWinLoading = ref<boolean>(true)

  await bonusesApi
    .getDailyBonusInfo()
    .then(response => {
      dailyBonusInfo.value = response.data || null
      return bonusesApi.getDailyBonusStreakList()
    })
    .then(response => (dailyBonusStreakList.value = response.data || []))
    .finally(() => (isDailyBonusInfoLoading.value = false))

  const currentWeek = computed<number>(() =>
    dailyBonusInfo.value
      ? Math.floor(dailyBonusInfo.value.dailyStreak.dailyProgressID / WEEKS.length) + 1
      : 1,
  )

  const cardsStreaksProgressStyle = computed<CSSProperties>(() => ({
    width:
      dailyBonusInfo.value && dailyBonusInfo.value.dailyStreak.dailyProgressID > 1
        ? `${(100 * dailyBonusInfo.value.dailyStreak.dailyProgressID) / DAYS_COUNT}%`
        : '1%',
  }))

  const weekLevelMap = computed<Record<number, number>>(
    () =>
      dailyBonusStreakList.value.reduce(
        (acc, dayItem) => ({ ...acc, [dayItem.week]: dayItem.lvl }),
        {},
      ),
    {},
  )

  const caseDataList = computed<TDailyBonusInfoCaseResponse[]>(() => {
    if (dailyBonusInfo.value) {
      return Object.values(dailyBonusInfo.value.caseData)
        .sort((a, b) => b.price - a.price)
        .slice(0, 3)
    }

    return []
  })

  const openDailyCardsModalHandler = async () => {
    if (!dailyBonusInfo.value) return

    const { useModal } = await import('vue-final-modal')

    const { open, close } = useModal({
      component: DailyCardsModal,
      attrs: {
        dailyBonusInfo: dailyBonusInfo.value,
        streakList: dailyBonusStreakList.value,
        onClose: () => {
          close()
        },
      },
    })

    open()
  }

  onMounted(() => {
    bonusesApi
      .getDailyBonusLiveWin()
      .then(response => (dailyBonusLiveWin.value = response.data || []))
      .finally(() => (isDailyBonusLiveWinLoading.value = false))
  })
</script>

<style lang="scss" src="./BonusesDailyCards.scss" />
