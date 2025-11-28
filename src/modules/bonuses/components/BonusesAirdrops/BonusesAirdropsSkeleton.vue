<template>
  <div class="bonuses-airdrops-skeleton">
    <Skeleton v-for="i in 18" width="100%" :height="null" class="bonuses-airdrops-skeleton--item" />
  </div>
</template>

<script setup lang="ts">
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
</script>

<style lang="scss" src="./BonusesAirdropsSkeleton.scss"></style>
