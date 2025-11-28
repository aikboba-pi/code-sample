<template>
  <div class="daily-bonus-guaranteed-prizes-skeleton">
    <Skeleton
      v-for="i in 10"
      :width="null"
      :height="null"
      class="daily-bonus-guaranteed-prizes-skeleton--item"
    />
  </div>
</template>

<script setup lang="ts">
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
</script>

<style lang="scss" src="./DailyBonusGuaranteedPrizesSkeleton.scss"></style>
