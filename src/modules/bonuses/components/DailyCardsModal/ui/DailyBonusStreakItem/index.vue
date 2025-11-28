<template>
  <component
    :is="tag"
    ref="streakItemEl"
    class="daily-bonus-streak-item"
    :class="[
      { 'daily-bonus-streak-item__active': isCurrentDay },
      `daily-bonus-streak-item__type-${streakItem.type}`,
      `daily-bonus-streak-item__week-${streakItem.week}`,
      { 'daily-bonus-streak-item__finish': isLast },
      { 'daily-bonus-streak-item__can-claim': canClaimStreak },
    ]"
  >
    <shine-svg aria-hidden="true" class="daily-bonus-streak-item--icon abs-center shine-svg" />

    <span v-if="!isLast" class="daily-bonus-streak-item--day">
      {{ streakDay }} day{{ streakDay > 1 ? 's' : '' }}
    </span>

    <img
      v-if="isLast"
      :src="streakItem.img"
      alt="Гарантированная награда"
      class="daily-bonus-streak-item--streak-image"
    />
    <div v-else class="daily-bonus-streak-item--img-wrapper abs-center">
      {{ streakText }}
    </div>

    <template v-if="!isLast">
      <div v-if="myLVL < streakItem.lvl" class="daily-bonus-streak-item--reached">
        Reach<br />level {{ streakItem.lvl }}
      </div>
      <button
        v-else-if="canClaimStreak"
        class="cl-button cl-button--success-button cl-button--small-button"
        :disabled="isClaimInProgress"
        @click="emit('claim')"
      >
        Забрать
      </button>
      <div
        v-else-if="
          streakDay < dailyStreak.dailyProgressID ||
          (isCurrentDay && (dailyStreak.isClaimed || isClaimedDay === streakDay))
        "
        class="daily-bonus-streak-item--success"
      >
        <AppIcon name="checkmark-2" class="daily-bonus-streak-item--success-icon" />
      </div>
      <AppIcon v-else name="clock" class="daily-bonus-streak-item--clock-icon" />
    </template>

    <div v-else class="daily-bonus-streak-item--last-text">
      <span class="daily-bonus-streak-item--last-text-day">
        {{ streakDay }} day{{ streakDay > 1 ? 's' : '' }}
      </span>

      <div class="daily-bonus-streak-item--last-text-crate-wrapper">
        <span class="daily-bonus-streak-item--last-text-crate-text1 sulphur-bg-after">
          <span>Получай крейт за ≈ 2</span>
        </span>
        <span class="daily-bonus-streak-item--last-text-crate-text2">каждый день!</span>
      </div>

      <div class="daily-bonus-streak-item--last-text-bottom">
        <template v-if="dailyStreak.dailyProgressID === 28">
          <div
            v-if="streakItem.dailyWagered"
            class="daily-bonus-streak-item--last-text-bottom-wagered"
          >
            <span class="daily-bonus-streak-item--last-text-bottom-wagered-title">Поставлено</span>
            <span class="daily-bonus-streak-item--last-text-bottom-wagered-values">
              <span class="daily-bonus-streak-item--last-text-bottom-wagered-values-current">
                {{ currentWagered?.current ? convert(currentWagered.current) : '0.00' }}
              </span>
              <span class="sulphur-bg-after"></span>
              <span class="daily-bonus-streak-item--last-text-bottom-wagered-values-delimiter">
                /
              </span>
              <span class="daily-bonus-streak-item--last-text-bottom-wagered-values-required">
                {{ convert(streakItem.dailyWagered) }}
              </span>
              <span class="sulphur-bg-after"></span>
            </span>
          </div>
          <button
            v-else-if="canClaimStreak"
            class="cl-button cl-button--success-button cl-button--small-button"
            :disabled="isClaimInProgress"
            @click="emit('claim')"
          >
            Забрать
          </button>
        </template>
        <span v-else class="daily-bonus-streak-item--last-text-bottom-text">
          Поздравляем! Заходите ежедневно и получайте гарантированную награду.
        </span>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
  import {
    EDailyBonusStreakType,
    type TDailyBonusInfoStreakResponse,
    type TDailyBonusStreakItemResponse,
    type TDailyBonusWageredResponse,
  } from '@/core/modules/bonuses'
  import ShineSvg from '@/assets/backgrounds/cards/shine.svg'
  import { AppIcon } from '@/core/components'
  import { useUserStore } from '@/core/modules/user'
  import { computed, onMounted, ref } from 'vue'
  import { convert } from '@/core/utils/currency.ts'

  const props = withDefaults(
    defineProps<{
      streakItem: TDailyBonusStreakItemResponse
      tag?: string
      isLast?: boolean
      dailyStreak: TDailyBonusInfoStreakResponse
      currentWagered: TDailyBonusWageredResponse | null
      canClaimDay: number
      isClaimedDay: number
      isClaimInProgress: boolean
    }>(),
    {
      tag: 'div',
    },
  )

  // Emits
  const emit = defineEmits<{
    mounted: []
    claim: []
  }>()

  const userStore = useUserStore()

  const streakItemEl = ref<HTMLElement | null>(null)

  const myLVL = computed<number>(() => userStore.userData?.myLVL || 0)
  const streakDay = computed<number>(() => (props.streakItem.week - 1) * 7 + props.streakItem.day)
  const isCurrentDay = computed(() => streakDay.value === props.dailyStreak.dailyProgressID)
  const streakText = computed<string>(() => {
    switch (props.streakItem.type) {
      case EDailyBonusStreakType.Capsule:
      case EDailyBonusStreakType.OpenNextWeek:
      case EDailyBonusStreakType.Skin:
        return `x${props.streakItem.value}`

      case EDailyBonusStreakType.Reopen:
        return `+${props.streakItem.value} card`

      case EDailyBonusStreakType.Sulfur:
      default:
        return String(convert(props.streakItem.value))
    }
  })
  const canClaimStreak = computed<boolean>(
    () =>
      isCurrentDay.value &&
      (props.dailyStreak.canClaim || props.canClaimDay === streakDay.value) &&
      props.isClaimedDay !== streakDay.value,
  )

  onMounted(() => {
    if (streakItemEl.value && props.streakItem.type === EDailyBonusStreakType.Skin) {
      streakItemEl.value.style.setProperty('--bg-image', `url(${props.streakItem.img})`)
    }

    emit('mounted')
  })
</script>

<style lang="scss" src="./DailyBonusStreakItem.scss" />
