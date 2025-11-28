<template>
  <VueFinalModal
    v-bind="modalOptions"
    class="crate-modal cl-modal flex items-start md:items-center md:justify-center"
    transition="vfm-fade"
    overlay-transition="vfm-fade"
  >
    <div class="crate-modal--inner cl-modal--inner">
      <header>
        <h1 class="cl-modal--title">Frame Capsule</h1>
      </header>

      <div v-if="isCrateDataLoading">Data loading...</div>

      <div v-else-if="crateData && !isCrateDataLoading" class="crate-modal--body">
        <div class="crate-modal--roll-wrapper">
          <div class="crate-modal--roll-game">
            <div
              ref="crateRollContainerRef"
              class="crate-roll-container flex flex-row items-center justify-space-between relative w-full max-w-[1140px] border-[4px] border-[#1F2533] h-[200px] md:h-[248px] lg:h-[280px] overflow-hidden"
              :data-count="count > 1 ? 'multiple' : 'single'"
            >
              <div
                class="absolute bg-[#FF543A] z-10 [box-shadow:0_0_24px_10px_rgba(255,_84,_58,_0.20)]"
                :class="{
                  'h-full w-[2px] left-[50%] translate-x-[-50%] top-0': count === 1,
                  'h-[2px] top-[50%] left-0 w-full translate-y-[-50%]': count > 1,
                }"
              >
              </div>
              <div
                v-if="crateRollItems.length > 0"
                class="w-full flex flex-row items-center justify-around max-w-[1140px]"
              >
                <div
                  v-for="(roll, rdx) in crateRollItems"
                  :key="`${rdx}_crate-battle__center-roll-css_${windowWidth}`"
                  class="relative flex flex-col items-center justify-center max-w-[1140px]"
                  :class="edgeFadeClass"
                  :style="{
                    width: count > 1 ? rollStyle.width + 'px' : 'auto',
                    height: count > 1 ? rollStyle.height + 'px' : 'auto',
                  }"
                >
                  <RollItem
                    ref="rollItemRef"
                    :direction="count > 1 ? 'vertical' : 'horizontal'"
                    :item-height="rollStyle.itemHeight"
                    :item-width="rollStyle.itemWidth"
                    :container-height="count > 1 ? rollStyle.height : 'auto'"
                    :container-width="count > 1 ? rollStyle.width : 'auto'"
                    :shadow-height="rollStyle.shadowSize"
                    :shadow-width="rollStyle.shadowSize"
                    :forceStart="false"
                    :gap-size="12"
                    :item-key="rdx"
                    :dop-dis="rollStyle.dopDis"
                    :items="roll.filter(item => item && item.color)"
                    :show-bonus="false"
                    :spinSum="crateStore.spinSum"
                    :shiningSize="rollStyle.shiningSize"
                    :is-mobile="isMobile"
                    :enableConfetti="true"
                    :casePrice="crateStore.price || 0"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="crate-modal--roll-controls">
            <button
              class="cl-button cl-button--primary-button cl-button--large-button"
              :disabled="isRollInProgress"
              @click.prevent="open"
            >
              Открыть
            </button>
          </div>
        </div>

        <div v-if="crateData.items !== null" class="cl-case-items">
          <CaseItemCard
            v-for="i in crateData.items"
            :key="i.id + '_cases-items__item'"
            :item-name="i.name"
            :price="i.price"
            :image-url="i.img"
            :item-color="i.color"
            :case-price="crateData.price || 0"
            :discount="i.percent"
          />
        </div>
      </div>

      <AppIcon name="close" class="cl-modal--close-btn" :size="16" @click="emit('close')" />
    </div>
  </VueFinalModal>
</template>

<script setup lang="ts">
  import { modalOptions } from '@/core/config/modal.ts'
  import { VueFinalModal } from 'vue-final-modal'
  import { AppIcon, CaseItemCard, RollItem } from '@/core/components'
  import { computed, onMounted, ref } from 'vue'
  import { fetchCrateBySlug } from '@/modules/games/crate/api.ts'
  import type { CaseItem, CrateData } from '@/modules/games/crate/types.ts'
  import { useMediaQuery, useWindowSize } from '@vueuse/core'
  import { useCrateStore } from '@/modules/games/crate/store.ts'
  import type { TAirdropItemResponse } from '@/core/modules/bonuses'

  const props = defineProps<{
    airdrop: TAirdropItemResponse
  }>()

  // Emits
  const emit = defineEmits<{
    close: []
    success: []
  }>()

  const crateStore = useCrateStore()
  const { width: windowWidth } = useWindowSize()
  const isMobile = useMediaQuery('(max-width: 768px)')

  const crateData = ref<CrateData | null>(null)
  const isCrateDataLoading = ref<boolean>(true)
  const isRollInProgress = ref<boolean>(false)
  // Cache for dynamic width during animations to prevent breaking roll animations
  const cachedDynamicWidth = ref<number | null>(null)
  const crateRollContainerRef = ref<HTMLElement | null>(null)
  const rollItemRef = ref([])
  const cobaltSpinIsActive = ref(false)
  const cobaltSpinEffectActive = ref<any[]>([])
  const pendingSecondPhase = ref<any[]>([])
  const pendingCobaltSpinSecondPhases = ref(0)
  const pendingCobaltSpinSecondPhasesCount = ref(0)
  const counterCallback = ref(0)
  const activeTimeouts = ref<number[]>([])

  // History queue: ensures items are added at a fixed cadence
  const historyEnqueueDelayMs = 250
  const historyQueue = ref<any[]>([])
  const isHistoryQueueProcessing = ref(false)
  const historyQueueTimeoutId = ref<number | null>(null)

  const crateRollItems = computed<CaseItem[][]>(() => {
    const res = []

    if (crateData.value && !isCrateDataLoading.value) {
      res.push(crateData.value.items)

      if (crateData.value.extraData) res.push(crateData.value.extraData)
    }

    return res
  })

  const count = computed<number>(() => (crateData.value?.extraData ? 2 : 1))

  // Calculate dynamic width based on actual container width and count
  const dynamicWidth = computed<number>(() => {
    // During animations, return cached value to prevent breaking roll animations
    if (crateStore.disableOpen && cachedDynamicWidth.value !== null) {
      return cachedDynamicWidth.value
    }

    if (!crateRollContainerRef.value || count.value === 2) {
      // Fallback to responsive base width if container ref not available
      const containerWidth = windowWidth.value
      if (containerWidth > 1023) return 220
      if (containerWidth > 767) return 150
      return 85
    }

    // Get actual container width from DOM
    const containerRect = crateRollContainerRef.value.getBoundingClientRect()
    const actualContainerWidth = containerRect.width

    // Account for padding and gaps in the crate-roll-container
    const containerPadding = 8 // 4px border on each side
    const availableWidth = actualContainerWidth - containerPadding

    // Calculate width per roll item (evenly distributed)
    const widthPerItem = Math.floor(availableWidth / count.value)

    // Ensure minimum width constraints
    const minWidth = 40
    const calculatedWidth = Math.max(widthPerItem, minWidth)

    // Cache the calculated width for use during animations
    cachedDynamicWidth.value = calculatedWidth

    return calculatedWidth
  })

  const rollStyle = computed(() => {
    const width = windowWidth.value
    const dynamicItemWidth = dynamicWidth.value

    const styles = {
      lg: {
        width: dynamicItemWidth,
        height: 270,
        itemWidth: 142,
        itemHeight: 142,
        shadowSize: 320,
        dopDis: 10,
        jackpotWidth: 'auto',
        jackpotHeight: 'auto',
        jackpotItemWidth: 280,
        jackpotItemHeight: 280,
        gapSize: 0,
        shiningSize: 115,
      },
      md: {
        width: dynamicItemWidth,
        height: 240,
        itemWidth: 100,
        itemHeight: 100,
        shadowSize: 150,
        dopDis: 10,
        jackpotWidth: 'auto',
        jackpotHeight: 'auto',
        jackpotItemWidth: 280,
        jackpotItemHeight: 280,
        gapSize: 16,
        shiningSize: 70,
      },
      sm: {
        width: dynamicItemWidth,
        height: 194,
        itemWidth: 56,
        itemHeight: 56,
        shadowSize: 90,
        dopDis: 20,
        jackpotWidth: 'auto',
        jackpotHeight: 'auto',
        jackpotItemWidth: 280,
        jackpotItemHeight: 280,
        gapSize: 24,
        shiningSize: 20,
      },
    }

    if (width > 1023) return styles.lg
    if (width > 767) return styles.md
    return styles.sm
  })

  // Edge fading class for the roll container
  const edgeFadeClass = computed<string>(() => {
    if (count.value === 1) {
      return 'edge-fade-horizontal' // Single item: horizontal layout, fade left and right edges
    } else {
      return 'edge-fade-vertical' // Multiple items: vertical layout, fade top and bottom edges
    }
  })

  const generateHistoryKey = (): number => Math.floor(Math.random() * 100000)

  const processHistoryQueue = () => {
    if (isHistoryQueueProcessing.value) return
    isHistoryQueueProcessing.value = true

    const scheduleNext = () => {
      if (historyQueue.value.length === 0) {
        isHistoryQueueProcessing.value = false
        historyQueueTimeoutId.value = null
        return
      }

      const timeoutId = window.setTimeout(() => {
        const nextItem = historyQueue.value.shift()
        if (nextItem) {
          crateStore.pushHistory(nextItem)
        }
        scheduleNext()
      }, historyEnqueueDelayMs)

      // Track timeout for cleanup on unmount
      activeTimeouts.value.push(timeoutId as unknown as number)
      historyQueueTimeoutId.value = timeoutId as unknown as number
    }

    scheduleNext()
  }

  const enqueueHistoryItem = (item: any) => {
    historyQueue.value.push(item)
    if (!isHistoryQueueProcessing.value) {
      processHistoryQueue()
    }
  }

  const open = async () => {
    if (crateData.value) {
      isRollInProgress.value = true

      const { useTranslatedToast } = await import('@/core/utils/toast')
      const toast = useTranslatedToast()

      try {
        const response = await crateStore.open(count.value, {
          caseId: crateData.value.caseID,
          time: 6300,
          airdropID: props.airdrop.id,
        })

        if (!response) {
          isRollInProgress.value = false
          console.error('Store returned null response:', {
            caseId: crateData.value.caseID,
          })
          crateStore.resetDisableOpen()
          toast.error('Нет ответа от сервера')
          return false
        }

        if (response.status !== 'success') {
          isRollInProgress.value = false
          crateStore.resetDisableOpen()
          toast.error(response?.message || 'Ошибка открытия')
          return false
        }

        if (!response.data || !response.data.item) {
          isRollInProgress.value = false
          crateStore.resetDisableOpen()
          toast.error('Неверные данные ответа')
          return false
        }

        emit('success')

        // Initialize animation state
        counterCallback.value = 0
        cobaltSpinEffectActive.value = Array(count.value).fill(false)
        pendingSecondPhase.value = Array(count.value).fill(null)
        pendingCobaltSpinSecondPhases.value = 0
        pendingCobaltSpinSecondPhasesCount.value = 0

        // Count how many cobalt spin second phases are expected
        response.data.item.forEach((item: any) => {
          const needsCobaltSpin =
            cobaltSpinIsActive.value &&
            crateStore.spinSum !== null &&
            item.price >= crateStore.spinSum
          if (needsCobaltSpin) {
            pendingCobaltSpinSecondPhasesCount.value++
          }
        })

        // Start the roll animations
        startRollAnimations(response.data.item)
      } catch (error) {
        isRollInProgress.value = false
        console.error('Open crate error:', error)
        crateStore.resetDisableOpen()
        toast.error('Ошибка открытия кейса')
      }
    }
  }

  const startRollAnimations = (wonItems: CaseItem[]) => {
    if (rollItemRef.value && rollItemRef.value.length > 0) {
      rollItemRef.value.forEach((el, idx) => {
        if (wonItems[idx] && wonItems[idx].color) {
          const rand = Math.round(100 + Math.random() * (500 - 100))

          el.drawItems(
            0,
            0,
            () => {
              counterCallback.value++

              // Enqueue this item into history with a fixed cadence
              if (!wonItems[idx]._handledByCobaltSpin) {
                enqueueHistoryItem({
                  ...wonItems[idx],
                  key: generateHistoryKey(),
                })
              }
            },
            wonItems[idx],
            crateStore.historyItems.length > 0 ? rand : false,
          )
        }
      })
    }
  }

  onMounted(() => {
    fetchCrateBySlug(props.airdrop.slug)
      .then(response => (crateData.value = response.data || null))
      .finally(() => (isCrateDataLoading.value = false))
  })
</script>

<style scoped lang="scss" src="./CrateModal.scss" />
