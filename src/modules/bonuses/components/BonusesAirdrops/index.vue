<template>
  <WrapperTitle title="Airdrops" class="bonuses-airdrops relative">
    <template v-if="filteredAirdrops.length">
      <div class="hide-capsules absolute top-0 right-0 flex items-center gap-3">
        <span class="text-[#A3B5E5] font-['Inter'] text-[14px] font-normal leading-[130%]">
          [[Hide capsules]]
        </span>
        <div
          :class="[
            'flex items-center ml-4 cursor-pointer min-w-[24px] min-h-[16px] md:ml-auto w-[24px] h-[16px] p-[3px] rounded-[2px]',
            isCapsulesHidden ? 'bg-[#5A762B]' : 'bg-[#606D8E]',
          ]"
          @click="handleCapsulesToggle"
        >
          <div
            :class="[
              'transition-all duration-200 w-[10px] h-[10px] rounded-[2px] shadow',
              isCapsulesHidden ? 'bg-[#DDF2B9] translate-x-[8px]' : 'bg-[#A3B5E4]',
            ]"
          >
          </div>
        </div>
      </div>

      <ul class="bonuses-airdrops--list">
        <li
          v-for="airdrop in paginatedAirdrops"
          :key="airdrop.id"
          class="bonuses-airdrops--list-item"
        >
          <img :src="airdrop.img" :alt="airdrop.name" class="bonuses-airdrops--list-item-image" />

          <button
            class="cl-button cl-button--primary-button bonuses-airdrops--list-item-button"
            @click.prevent="openCrateModalHandler(airdrop)"
          >
            Get now

            <span
              v-if="airdrop.expirationTime && airdrop.expirationTime - now() < 86400"
              class="bonuses-airdrops--list-item-button-counter gap-1.5"
            >
              <AppIcon name="fire" :size="16" :color="'#FEB75F'" />
              <TimerCountdown
                :date="airdrop.expirationTime"
                :font-size="'12px'"
                :font-weight="'700'"
                type="default"
              />
            </span>
            <div
              v-else-if="airdrop.expirationTime && airdrop.expirationTime - now() > 0"
              class="bonuses-airdrops--list-item-button-counter gap-1.5 text-white font-[12px] font-bold leading-[130%] font-['Roboto_Condensed']"
            >
              <AppIcon name="fire" :size="16" :color="'#FEB75F'" />
              {{ parseInt(toDateAgoTimerDays(airdrop.expirationTime - now())) }}
              {{
                $t(
                  'profile.stats.rewards.d',
                  parseInt(toDateAgoTimerDays(airdrop.expirationTime - now())),
                )
              }}
            </div>
          </button>
        </li>
      </ul>

      <Pagination
        v-if="showPagination"
        class="mt-1"
        :currentPage="currentPage"
        :totalPages="totalPages"
        @pageChange="handlePageChange"
      />
    </template>

    <div
      v-if="!isAirdropsListLoading && !allAirdrops.length"
      class="bonuses-airdrops--fallback flex-column-center"
    >
      <AppIcon name="hidden" class="bonuses-airdrops--fallback-icon" />
      <span>Доступных airdrops на данный момент нет</span>
    </div>
  </WrapperTitle>
</template>

<script setup lang="ts">
  import { WrapperTitle } from '@/core/components/layout'
  import { AppIcon } from '@/core/components'
  import { bonusesApi, CrateModal, type TAirdropItemResponse } from '@/core/modules/bonuses'
  import { onMounted, ref, computed, watch } from 'vue'
  import Pagination from '@/core/components/pagination/Pagination.vue'
  import { useMediaQuery } from '@vueuse/core'
  import TimerCountdown from '@/core/components/TimerCountdown.vue'
  import { useGlobalTime } from '@/core/composables/useGlobalTime'
  import { MEDIA_QUERY } from '@/core'

  // All airdrops from API
  const allAirdrops = ref<TAirdropItemResponse[]>([])
  const isAirdropsListLoading = ref<boolean>(true)
  const currentPage = ref<number>(1)
  const isCapsulesHidden = ref<boolean>(false)
  const { now } = useGlobalTime()
  const toDateAgoTimerDays = (seconds: number) => {
    return Math.floor(seconds / 86400)
  }
  // Responsive breakpoints
  const isMobile = useMediaQuery(MEDIA_QUERY.MOBILE)
  const isTablet = useMediaQuery(MEDIA_QUERY.TABLET)
  const isDesktop = useMediaQuery(MEDIA_QUERY.DESKTOP)

  // Items per page based on screen size
  const itemsPerPage = computed(() => {
    if (isMobile.value) return 6
    if (isTablet.value) return 12
    if (isDesktop.value) return 15
    return 18 // Desktop
  })

  // Filter airdrops based on hide capsules toggle
  // If capsules are hidden, filter out items where bonusGame === 0
  const filteredAirdrops = computed(() => {
    if (isCapsulesHidden.value) {
      return allAirdrops.value.filter(airdrop => +airdrop.type !== 2)
    }
    return allAirdrops.value
  })

  // Calculate total pages
  const totalPages = computed(() => {
    return Math.ceil(filteredAirdrops.value.length / itemsPerPage.value)
  })

  // Show pagination only if there are more items than items per page
  const showPagination = computed(() => {
    return filteredAirdrops.value.length > itemsPerPage.value
  })

  // Paginated airdrops for current page
  const paginatedAirdrops = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value
    const end = start + itemsPerPage.value
    return filteredAirdrops.value.slice(start, end)
  })

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      // Scroll to top of list when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Reset to page 1 when filters change or items per page changes
  watch([isCapsulesHidden, itemsPerPage], () => {
    currentPage.value = 1
  })

  const getAirdropList = async () => {
    await bonusesApi
      .getAirdropList()
      .then(response => {
        allAirdrops.value = response.data || []
        // Reset to page 1 when data is loaded
        currentPage.value = 1
      })
      .catch(async error => {
        const { useTranslatedToast } = await import('@/core/utils/toast')

        useTranslatedToast().error(error.message)
      })
      .finally(() => (isAirdropsListLoading.value = false))
  }

  const handleCapsulesToggle = () => {
    isCapsulesHidden.value = !isCapsulesHidden.value
    localStorage.setItem('hideAirdropCapsules', JSON.stringify(isCapsulesHidden.value))
  }

  onMounted(async () => {
    isCapsulesHidden.value = JSON.parse(localStorage.getItem('hideAirdropCapsules') || 'false')
    await getAirdropList()
  })

  const openCrateModalHandler = async (airdrop: TAirdropItemResponse) => {
    const { useModal } = await import('vue-final-modal')

    const { open, close } = useModal({
      component: CrateModal,
      attrs: {
        airdrop,
        onSuccess: getAirdropList,
        onClose: () => {
          close()
        },
      },
    })

    open()
  }
</script>

<style lang="scss" scoped src="./BonusesAirdrops.scss" />
