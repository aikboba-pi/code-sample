<template>
  <WrapperTitle
    title="Tasks"
    class="bonuses-tasks gap-0! mb-0!"
    info="Модерация заданий может занимать до 3ч, бонус придет автоматически. ВАЖНО: Любая попытка обмана приведет к отказу от приза и блокировке задания без возможности обжалования."
  >
    <div
      :class="[
        'bonuses-tasks--list',
        { 'cl-native-scroll cl-native-scroll__horizontal': isMobile },
      ]"
    >
      <!-- Referral Task -->
      <bonuses-tasks-item
        v-if="shouldShowReferral && isTaskInCurrentPage('referral')"
        class="bonuses-tasks--list-item"
        type="referral"
        title="Реферальный бонус"
        :src="welcomeBonusImg"
        img-alt="Реферальный бонус"
        :initial-ref-code="props.pendingRefCode"
        @submit-referral="submitReferral"
      >
        <template #subtitle>
          Используйте реферальный код
          <span class="bonuses-tasks-item--descr-note">Cobaltlab</span>
          и получи крейт.
        </template>
      </bonuses-tasks-item>

      <!-- Refill Task -->
      <bonuses-tasks-item
        v-if="isTaskInCurrentPage('refill')"
        class="bonuses-tasks--list-item"
        type="refill"
        title="Бонус за пополнение"
        subtitle="Пополняй баланс и получай уникальный крейт ежедневно."
      >
        <template #image>
          <img
            src="@/assets/bonuses/refill-bonus.png"
            srcset="
              @/assets/bonuses/refill-bonus.png 1x,
              @/assets/bonuses/refill-bonus.png 2x,
              @/assets/bonuses/refill-bonus.png 3x
            "
            alt="Refill bonus"
            class="bonuses-tasks-item--image"
          />
        </template>
        <template #button>
          <button
            v-if="
              userStore.userData &&
              ((userStore.userData as any).freeDepCase === true ||
                (userStore.userData as any).freeDepCase === false)
            "
            class="cl-button cl-button--primary-button cl-button--large-button bonuses-tasks-item--free-button cl-button__column"
            :disabled="!(userStore.userData as any).freeDepCase"
            @click.prevent="useWalletStore().openModal()"
          >
            Пополнить

            <span class="bonuses-tasks-item--free-button-label">Получи крейт бесплатно</span>
          </button>
          <button
            v-else-if="
              userStore.userData && typeof (userStore.userData as any).freeDepCase === 'number'
            "
            class="cl-button cl-button--secondary-button cl-button--large-button bonuses-tasks-item--free-button cl-button__column"
            disabled
          >
            <CountdownTimer
              :targetDate="(userStore.userData as any).freeDepCase"
              size="medium"
              class="whitespace-nowrap"
              @time-is-up="handleFreeDepCaseTimeUp"
            />
          </button>
        </template>
      </bonuses-tasks-item>

      <!-- Discord Task -->
      <bonuses-tasks-item
        v-if="isTaskInCurrentPage('social')"
        class="bonuses-tasks--list-item"
        type="social"
        :task="discordTaskObject"
        :steps="{ current: discordStatusMessage.progress, total: 3 }"
        title="Discord bonus"
        :subtitle="discordStatusMessage.text"
        :soc-net-described-status="!!userStore.userConnections?.['discordID']"
        :is-data-sending="isRewardTaskCheckRequest['discord']"
        :is-task-checking="isDiscordTaskChecking"
        :executeBtnText="
          !userStore.userData?.isInDiscord
            ? $t('wallet.bonusCondition.confirm')
            : $t('wallet.bonusCondition.verification')
        "
        @check-task-status="checkDiscordStatus"
        @connect-discord="connectDiscord"
      >
        <template #image>
          <img
            src="@/assets/bonuses/discord-bonus.png"
            srcset="
              @/assets/bonuses/discord-bonus.png    1x,
              @/assets/bonuses/discord-bonus@2x.png 2x,
              @/assets/bonuses/discord-bonus@3x.png 3x
            "
            alt="Discord bonus crate"
            class="bonuses-tasks-item--image"
          />
          <img
            src="@/assets/bonuses/discord-bonus-i2.png"
            srcset="
              @/assets/bonuses/discord-bonus-i2.png    1x,
              @/assets/bonuses/discord-bonus-i2@2x.png 2x,
              @/assets/bonuses/discord-bonus-i2@3x.png 3x
            "
            alt="Discord bonus crate"
            class="bonuses-tasks-item--image-i2"
          />
          <img
            src="@/assets/bonuses/discord-bonus-i3.png"
            srcset="
              @/assets/bonuses/discord-bonus-i3.png    1x,
              @/assets/bonuses/discord-bonus-i3@2x.png 2x,
              @/assets/bonuses/discord-bonus-i3@3x.png 3x
            "
            alt="Discord bonus crate"
            class="bonuses-tasks-item--image-i3"
          />
        </template>
      </bonuses-tasks-item>

      <!-- Reward Tasks -->
      <template v-if="rewardTasksListFiltered.length && !isRewardTasksListLoading">
        <bonuses-tasks-item
          v-for="task in paginatedRewardTasks"
          :key="task.id"
          class="bonuses-tasks--list-item"
          :is-reward-task-check-request="isRewardTaskCheckRequest[task.id]"
          :soc-net-described-status="socNetDescribedStatus[task.id]"
          :task="task"
          @check-task-status="checkTaskStatus"
        />
      </template>
    </div>

    <Pagination
      v-if="showPagination"
      class="mt-1"
      :currentPage="currentPage"
      :totalPages="totalPages"
      @pageChange="handlePageChange"
    />
  </WrapperTitle>
</template>

<script setup lang="ts">
  import { WrapperTitle } from '@/core/components/layout'
  import { bonusesApi, TASK_STATUSES, type TRewardTaskResponse } from '@/core/modules/bonuses'
  import { computed, ref, watch } from 'vue'
  import { userApi, useUserStore } from '@/core/modules/user'
  import { useConfigStore } from '@/core/modules/config'
  import { MEDIA_QUERY, useSocket } from '@/core'
  import BonusesTasksItem from './ui/BonusesTasksItem.vue'
  import { useI18n } from 'vue-i18n'
  import { CountdownTimer, Pagination } from '@/core/components'
  import { useWalletStore } from '@/core/modules/wallet'
  import { useMediaQuery } from '@vueuse/core'

  const props = defineProps<{
    pendingRefCode?: string | null
  }>()

  const userStore = useUserStore()
  const configStore = useConfigStore()
  const socket = useSocket()
  const { t } = useI18n()

  const rewardTasksList = ref<TRewardTaskResponse[]>([])
  const welcomeBonusImg = ref<string>('')
  const isRewardTasksListLoading = ref<boolean>(true)
  const isDiscordTaskChecking = ref<boolean>(false)
  const isRewardTaskCheckRequest = ref<Record<TRewardTaskResponse['id'] | string, boolean>>({})
  const currentPage = ref<number>(1)

  // Responsive breakpoints
  const isMobile = useMediaQuery(MEDIA_QUERY.MOBILE)
  const isTablet = useMediaQuery(MEDIA_QUERY.TABLET)
  const isDesktop = useMediaQuery(MEDIA_QUERY.DESKTOP)

  const shouldShowReferral = computed(() => !userStore.userData?.ref)

  /** Статусы подписки на соц. сеть */
  const socNetDescribedStatus = computed<Record<TRewardTaskResponse['id'], boolean>>(() =>
    rewardTasksList.value.reduce(
      (acc, item) => {
        const typeConnectsMap = userStore.typeConnectsMap as any
        const connectionKey = typeConnectsMap?.[item.socNet]?.userValue
        return {
          ...acc,
          [item.id]: !!(
            connectionKey &&
            userStore.userConnections?.[connectionKey as keyof typeof userStore.userConnections]
          ),
        }
      },
      {} as Record<TRewardTaskResponse['id'], boolean>,
    ),
  )

  const getData = async () => {
    await bonusesApi
      .getRewardTasksList()
      .then(response => {
        rewardTasksList.value = response.data || []
        return bonusesApi.getWelcomeBonusInfo()
      })
      .then(response => (welcomeBonusImg.value = response.data?.rewards?.[0]?.[0]?.img || ''))
      .catch(async error => {
        const { useTranslatedToast } = await import('@/core/utils/toast')

        useTranslatedToast().error(error.message)
      })
      .finally(() => (isRewardTasksListLoading.value = false))
  }

  await getData()

  const discordTaskObject = computed<TRewardTaskResponse>(() => {
    let res = {
      id: 0,
      title: '',
      subtitle: '',
      descr: '',
      img: null,
      warn: false,
      status: 0,
      buttonType: 0,
      taskType: 0,
      lang: [],
      socNet: 'discord',
      reward: {
        sfr: null,
        crate: Array(3).fill(1),
      },
    }

    if (userStore.userConnections?.discordID) {
      res = { ...res, url: configStore.config?.meta.social.discord ?? '' }
    }

    return res
  })

  const checkTaskStatus = async (id: TRewardTaskResponse['id']) => {
    isRewardTaskCheckRequest.value[id] = true
    await bonusesApi
      .checkRewardTaskStatus(id)
      .then(() => {
        const itemId = rewardTasksList.value.findIndex(item => item.id === id)

        if (~itemId) {
          rewardTasksList.value[itemId].status = TASK_STATUSES.CHECKING
        }
      })
      .catch(async error => {
        const { useTranslatedToast } = await import('@/core/utils/toast')

        useTranslatedToast().error(error.message)
      })
      .finally(() => (isRewardTaskCheckRequest.value[id] = false))
  }

  const checkDiscordStatus = async () => {
    isDiscordTaskChecking.value = true
    await userStore.checkStatuses('discord')
    await userStore.refreshUserData()
    isDiscordTaskChecking.value = false
  }

  const discordStatusMessage = computed(() => {
    if (userStore.userData) {
      if (!userStore.userConnections?.discordID) {
        return {
          text: t('wallet.bonusCondition.discord1'),
          progress: 1,
        }
      }

      if (!userStore.userData.isInDiscord) {
        return {
          text: t('wallet.bonusCondition.discord2'),
          progress: 2,
        }
      }

      if (!userStore.userData.isDiscordVerified) {
        return {
          text: t('wallet.bonusCondition.discord3'),
          progress: 3,
        }
      }
    }

    return {
      text: t('wallet.conditionsFilled'),
      progress: 0,
    }
  })

  const submitReferral = async (code: string) => {
    if (userStore.userData) {
      isRewardTaskCheckRequest.value['referral'] = true
      const { useTranslatedToast } = await import('@/core/utils/toast')

      userApi
        .useCoupon(code, 'ref')
        .then(response => {
          if (response.status === 'success' && userStore.userData) {
            userStore.userData.ref = code
            useTranslatedToast().success(t('other.successRefActivated'))
          }
        })
        .catch(error => {
          useTranslatedToast().error(error.message)
        })
        .finally(() => (isRewardTaskCheckRequest.value['referral'] = false))
    }
  }

  const rewardTasksListFiltered = computed(() =>
    rewardTasksList.value.filter(item => item.lang.includes(configStore.currentLanguage)),
  )

  // Count static tasks (referral, refill, discord)
  const staticTasksCount = computed(() => {
    let count = 2 // refill + discord (always shown)
    if (shouldShowReferral.value) count++ // referral (conditional)
    return count
  })

  // Items per page based on screen size
  const itemsPerPage = computed(() => {
    if (isMobile.value) return Infinity // No pagination on mobile, show all
    if (isTablet.value || isDesktop.value) return 3 // Tablet: 3 items per page
    return 4 // Desktop: 4 items per page
  })

  // Total items count
  const totalItemsCount = computed(() => {
    return staticTasksCount.value + rewardTasksListFiltered.value.length
  })

  // Total pages
  const totalPages = computed(() => {
    if (isMobile.value) return 1 // No pagination on mobile
    return Math.ceil(totalItemsCount.value / itemsPerPage.value)
  })

  // Show pagination only on PC/tablet when there are more items than itemsPerPage
  const showPagination = computed(() => {
    if (isMobile.value) return false
    return totalItemsCount.value > itemsPerPage.value
  })

  // Check if a static task should be shown on current page
  const isTaskInCurrentPage = (taskType: 'referral' | 'refill' | 'social') => {
    if (isMobile.value) return true // Show all on mobile

    const taskIndex = (() => {
      if (taskType === 'referral') return shouldShowReferral.value ? 0 : -1
      if (taskType === 'refill') return shouldShowReferral.value ? 1 : 0
      if (taskType === 'social') return shouldShowReferral.value ? 2 : 1
      return -1
    })()

    if (taskIndex === -1) return false

    const start = (currentPage.value - 1) * itemsPerPage.value
    const end = start + itemsPerPage.value
    return taskIndex >= start && taskIndex < end
  }

  // Paginated reward tasks (only API tasks)
  const paginatedRewardTasks = computed(() => {
    if (isMobile.value) {
      // On mobile, show all tasks (native scroll)
      return rewardTasksListFiltered.value
    }

    // On PC/tablet, calculate which reward tasks to show
    const start = (currentPage.value - 1) * itemsPerPage.value
    const end = start + itemsPerPage.value

    // Subtract static tasks from the range
    const staticCount = staticTasksCount.value
    const rewardStart = Math.max(0, start - staticCount)
    const rewardEnd = Math.max(0, end - staticCount)

    return rewardTasksListFiltered.value.slice(rewardStart, rewardEnd)
  })

  // Handle page change
  const handlePageChange = (page: number) => {
    currentPage.value = page
    // Scroll to top of tasks list
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Handle freeDepCase time up
  const handleFreeDepCaseTimeUp = () => {
    if (userStore.userData) {
      ;(userStore.userData as any).freeDepCase = true
    }
  }

  // Reset to page 1 when itemsPerPage changes or tasks list changes
  watch([itemsPerPage, totalItemsCount], () => {
    currentPage.value = 1
  })

  const connectDiscord = async () => {
    if (isRewardTaskCheckRequest.value['discord']) {
      return false
    }
    const toast = (await import('@/core/utils/toast')).useTranslatedToast()

    isRewardTaskCheckRequest.value['discord'] = true

    let link = null

    try {
      // Get Discord OAuth link using your existing API method
      const response = await userApi.getDiscordLink()

      if (response.status === 'success' && response.data) {
        link = response.data.url
      } else {
        // Use your toast notification system
        toast.error(response?.message || 'error')
        return false
      }
    } catch (error) {
      console.error('Failed to get Discord link:', error)
      return false
    }

    if (link === null) {
      return false
    }

    // Open popup window for Discord OAuth
    let win = window.open(link, 'gl', 'width=700,height=600,left=100,top=100')

    if (win === null) {
      // Fallback to direct navigation if popup blocked
      window.location.href = link
    } else {
      // Handle popup callback
      let callback = async (event: MessageEvent) => {
        if (event.data !== undefined && event.data?.event === 'discordLink') {
          window.removeEventListener('message', callback)
          let data = event.data.data

          if (data.status === 'success') {
            // Update user Discord ID directly
            if (userStore.userData) {
              userStore.userData.discordID = data.data.discordID
            }

            isRewardTaskCheckRequest.value['discord'] = false

            // Refresh user data to get updated Discord status
            await userStore.fetchUserData()
          } else {
            // Use your toast notification system for errors
            console.error('Discord connection failed:', data?.message || 'error')
            isRewardTaskCheckRequest.value['discord'] = false
          }
        }
      }

      // Set up message listener
      window.addEventListener('message', callback)

      // Monitor popup window closure
      let timer = setInterval(() => {
        if (win.closed) {
          clearInterval(timer)
          isRewardTaskCheckRequest.value['discord'] = false
          setTimeout(() => {
            window.removeEventListener('message', callback)
          }, 100)
        }
      }, 100)
    }
  }

  socket.on('updateRewardTask', async () => {
    await getData()
  })
</script>

<style lang="scss" src="./BonusesTasks.scss" />
