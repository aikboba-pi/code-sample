<template>
  <div class="bonuses-daily-cards-skeleton">
    <Skeleton :width="null" :height="null" class="bonuses-daily-cards-skeleton--cards" />

    <div class="bonuses-daily-cards-skeleton--live-win">
      <Skeleton
        v-for="i in 5"
        :width="null"
        :height="null"
        class="bonuses-daily-cards-skeleton--live-win-item"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
</script>

<style lang="scss" src="./BonusesDailyCardsSkeleton.scss"></style>
