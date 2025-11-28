<template>
  <button
    class="daily-cards-case-item"
    :class="[
      {
        'daily-cards-case-item__flipped': isFlipped,
      },
      {
        'daily-cards-case-item__skinHigh-skin': caseItem.id === 5,
        'daily-cards-case-item__skinMiddle-skin': caseItem.id === 3,
        'daily-cards-case-item__capsules-skin': caseItem.id === 1,
        'daily-cards-case-item__sulfur-skin': caseItem.id === 4,
        'daily-cards-case-item__skinLow-skin': caseItem.id === 2,
      },
    ]"
    @click.once="flipHandler"
  >
    <span class="daily-cards-case-item--inner">
      <span class="daily-cards-case-item--card daily-cards-case-item--card-back">
        <cobalt-logo class="daily-cards-case-item--card-logo" aria-hidden="true" />
      </span>

      <span class="daily-cards-case-item--card daily-cards-case-item--card-front">
        <span class="daily-cards-case-item--card-bg" />
        <span class="daily-cards-case-item--card-texture" />
        <cobalt-logo class="daily-cards-case-item--card-logo" aria-hidden="true" />
        <shine-svg aria-hidden="true" class="daily-cards-case-item--card-shine" />

        <img :src="caseItem.img" :alt="caseItem.name" class="daily-cards-case-item--card-img" />

        <span class="daily-cards-case-item--card-header">
          <span class="daily-cards-case-item--card-title">
            {{ caseItem.name }}
          </span>
          <span
            class="daily-cards-case-item--card-value"
            :class="{ 'daily-cards-case-item--card-value-x': caseItem.id === 1 }"
          >
            {{ caseItem.id === 1 ? `x${caseItem.price}` : convert(caseItem.price) }}
          </span>
        </span>
      </span>
    </span>
  </button>
</template>

<script setup lang="ts">
  import type { TDailyBonusInfoCaseResponse } from '@/core/modules/bonuses'
  import ShineSvg from '@/assets/backgrounds/cards/shine.svg'
  import CobaltLogo from '@/assets/backgrounds/cobalt-logo.svg'
  import { convert } from '@/core/utils/currency'

  const props = defineProps<{
    caseItem: TDailyBonusInfoCaseResponse
    isFlipped?: boolean
  }>()

  const emit = defineEmits<{
    flip: [data: TDailyBonusInfoCaseResponse]
  }>()

  const flipHandler = () => {
    emit('flip', props.caseItem)
  }
</script>

<style lang="scss" src="./DailyCardsCaseItem.scss"></style>
