<template>
  <VueFinalModal
    v-bind="modalOptions"
    class="crates-info-modal cl-modal flex items-start md:items-center md:justify-center"
    transition="vfm-fade"
    overlay-transition="vfm-fade"
  >
    <div class="crates-info-modal--inner cl-modal--inner">
      <div class="crates-info-modal--body">
        <div class="crates-info-modal--tabs cl-tabs cl-native-scroll cl-native-scroll__horizontal">
          <button
            v-for="crate in cratesGrouped"
            :key="crate.slug"
            class="cl-tabs--item"
            :class="{ 'cl-tabs--item__active': currentSlug === crate.slug }"
            @click.prevent="currentSlug = crate.slug"
          >
            <span class="cl-tabs--item-text-wrapper">
              <span>{{ crate.name }}</span>

              <span v-if="crate.count > 1" class="cl-tabs--item-amount-label">
                x{{ crate.count }}
              </span>
            </span>
          </button>
        </div>

        <div v-if="crateDataCache[currentSlug] && !isCrateDataLoading" class="cl-case-items">
          <CaseItemCard
            v-for="item in crateDataCache[currentSlug]?.items"
            :key="`${currentSlug}-${item.id}`"
            :item-name="item.name"
            :price="item.price"
            :image-url="item.img"
            :item-color="item.color"
            :case-price="crateDataCache[currentSlug]?.price || 0"
            :discount="item.percent"
          />
        </div>

        <case-items-skeleton v-if="isCrateDataLoading" />
      </div>

      <AppIcon name="close" class="cl-modal--close-btn" :size="16" @click="emit('close')" />
    </div>
  </VueFinalModal>
</template>

<script setup lang="ts">
  import { modalOptions } from '@/core/config/modal.ts'
  import { VueFinalModal } from 'vue-final-modal'
  import { AppIcon, CaseItemCard } from '@/core/components'
  import { computed, onMounted, ref, watch } from 'vue'
  import { fetchCrateBySlug } from '@/modules/games/crate/api.ts'
  import type { CrateData } from '@/modules/games/crate/types.ts'
  import type { TRewardTaskCrateResponse } from '@/core/modules/bonuses'
  import CaseItemsSkeleton from '@/core/components/molecules/Skeletons/CaseItemsSkeleton.vue'

  type TCratesGrouped = {
    [key: string]: CrateData & { count: number }
  }

  const props = defineProps<{
    crates: TRewardTaskCrateResponse[]
  }>()

  // Emits
  const emit = defineEmits<{
    close: []
  }>()

  const isCrateDataLoading = ref<boolean>(true)
  const currentSlug = ref<string>(props.crates[0].slug)
  const crateDataCache = ref<Record<string, CrateData | null>>({})

  const cratesGrouped = computed<TCratesGrouped>(() => {
    if (!props.crates.length) return {}

    return props.crates.reduce(
      (acc, current) => ({
        ...acc,
        [current.slug]: { ...current, count: acc[current.slug] ? acc[current.slug].count + 1 : 1 },
      }),
      {},
    )
  })

  const loadData = () => {
    if (!crateDataCache.value[currentSlug.value]) {
      isCrateDataLoading.value = true
      fetchCrateBySlug(currentSlug.value)
        .then(response => (crateDataCache.value[currentSlug.value] = response.data || null))
        .finally(() => (isCrateDataLoading.value = false))
    }
  }

  onMounted(() => {
    if (props.crates?.length) {
      loadData()
    }
  })

  watch(currentSlug, loadData)
</script>

<style scoped lang="scss" src="./CratesInfoModal.scss" />
