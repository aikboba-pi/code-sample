<template>
  <div class="bonuses-tasks-skeleton">
    <Skeleton v-for="i in 5" :width="null" :height="null" class="bonuses-tasks-skeleton--item" />
  </div>
</template>

<script setup lang="ts">
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
</script>

<style lang="scss" src="./BonusesTasksSkeleton.scss"></style>
