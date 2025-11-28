<template>
  <Skeleton
    v-for="i in 5"
    :width="null"
    :height="null"
    class="daily-cards-case-items-skeleton--item"
  />
</template>

<script setup lang="ts">
  import Skeleton from '@/core/components/skeleton/Skeleton.vue'
</script>

<style lang="scss" src="./DailyCardsCaseItemsSkeleton.scss" />
