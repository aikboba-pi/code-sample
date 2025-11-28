<template>
  <div
    class="bonuses-tasks-item"
    :class="[`bonuses-tasks-item__${type}`, { 'bonuses-tasks-item__warn': task?.warn }]"
  >
    <header class="bonuses-tasks-item--header">
      <h2 v-if="task?.title" class="bonuses-tasks-item--title">{{ $t(task.title) }}</h2>
      <h2 v-else class="bonuses-tasks-item--title">{{ title }}</h2>

      <span
        v-if="task?.subtitle || subtitle || $slots.subtitle"
        class="bonuses-tasks-item--descr font-inter"
      >
        <template v-if="task?.subtitle">{{ $t(task.subtitle) }}</template>
        <template v-else-if="subtitle">{{ subtitle }}</template>
        <slot v-else-if="$slots.subtitle" name="subtitle" />
      </span>
    </header>

    <div class="bonuses-tasks-item--image-wrapper">
      <template v-if="src || $slots.image">
        <img
          v-if="src"
          :src="src"
          :srcset="srcSet"
          :alt="imgAlt"
          class="bonuses-tasks-item--image"
        />
        <slot v-else-if="$slots.image" name="image" />
      </template>
      <template v-else-if="type === 'social'">
        <template v-if="task?.reward.crate">
          <img
            v-for="(crate, i) in task.reward.crate"
            :key="crate.img"
            :src="crate.img"
            :alt="$t(task.title)"
            :class="`bonuses-tasks-item--image${i > 0 ? `-i${i + 1}` : ''}`"
            @click="openCratesInfoModalHandler(task.reward.crate)"
          />
        </template>

        <img
          v-else
          src="@/assets/coins/coin-186.png"
          srcset="
            @/assets/coins/coin-186.png    1x,
            @/assets/coins/coin-186@2x.png 2x,
            @/assets/coins/coin-186@3x.png 3x
          "
          alt="Free suflur"
          class="bonuses-tasks-item--image"
        />

        <span v-if="task?.reward.sfr" class="bonuses-tasks-item--sfr">
          {{ convert(task.reward.sfr) }}
        </span>
      </template>
    </div>

    <form
      v-if="type === 'referral'"
      class="bonuses-tasks-item--form"
      @submit.prevent="submitReferral"
    >
      <input
        v-model="referralCode"
        class="cl-text-input"
        type="text"
        placeholder="Вставьте код"
        :readonly="isDataSending"
      />

      <button
        class="cl-button cl-button--primary-button cl-button--large-button bonuses-tasks-item--form-button cl-button__column"
        :disabled="!referralCode || isDataSending"
      >
        <AppIcon name="checkmark-circle" class="bonuses-tasks-item--form-button-icon" />
      </button>
    </form>

    <template v-if="type === 'social' && task">
      <button
        v-if="task.status === TASK_STATUSES.DONE"
        class="cl-button cl-button--success-button cl-button--large-button bonuses-tasks-item--free-button cl-button__column"
        disabled
      >
        Выполнено
      </button>
      <button
        v-else-if="task.status === TASK_STATUSES.CHECKING || isTaskChecking"
        class="cl-button cl-button--secondary-button cl-button--large-button bonuses-tasks-item--free-button cl-button__column"
        disabled
      >
        На проверке
      </button>
      <div v-else-if="socNetDescribedStatus" class="bonuses-tasks-item--task-buttons">
        <component
          :is="task.url ? 'a' : 'button'"
          :href="task.url || null"
          class="cl-button cl-button--primary-button cl-button--large-button bonuses-tasks-item--task-button"
          @click="emit('executeTask')"
        >
          {{ executeBtnText ?? 'Выполнить' }}
        </component>
        <button
          class="cl-button cl-button--secondary-button cl-button--large-button bonuses-tasks-item--task-button"
          :disabled="isRewardTaskCheckRequest"
          @click.prevent="emit('checkTaskStatus', task.id)"
        >
          Проверить
        </button>
      </div>
      <component
        :is="task.url ? 'a' : 'button'"
        v-else
        :href="task.url || null"
        class="cl-button cl-button--primary-button cl-button--large-button bonuses-tasks-item--free-button cl-button__column"
        :disabled="isDataSending"
        @click="emit('connectDiscord')"
      >
        Привязать

        <span v-if="task.reward.crate" class="bonuses-tasks-item--free-button-label">
          Получи {{ task.reward.crate.length }} крейта бесплатно
        </span>
      </component>

      <div class="bonuses-tasks-item--steps">
        Шаг {{ steps?.current ?? (!socNetDescribedStatus ? 1 : 2) }}/
        <span class="bonuses-tasks-item--steps-amount">{{ steps?.total ?? '2' }}</span>
      </div>
    </template>

    <slot name="button" />
  </div>
</template>

<script setup lang="ts">
  import { AppIcon } from '@/core/components'
  import { ref, watch } from 'vue'
  import { CratesInfoModal, TASK_STATUSES, type TRewardTaskResponse } from '@/core/modules/bonuses'
  import { convert } from '@/core/utils/currency.ts'

  const props = withDefaults(
    defineProps<{
      task?: TRewardTaskResponse
      type?: 'referral' | 'social' | 'refill'
      title?: string
      subtitle?: string
      src?: string
      imgAlt?: string
      srcSet?: string
      isDataSending?: boolean
      socNetDescribedStatus?: boolean
      isRewardTaskCheckRequest?: boolean
      isTaskChecking?: boolean
      executeBtnText?: string
      steps?: {
        current: number
        total: number
      }
      initialRefCode?: string | null
    }>(),
    {
      type: 'social',
    },
  )

  const emit = defineEmits<{
    submitReferral: [data: string]
    checkTaskStatus: [id: number]
    connectDiscord: []
    executeTask: []
  }>()

  const referralCode = ref<string>(props.initialRefCode || '')

  // Watch for initialRefCode changes and update input
  watch(
    () => props.initialRefCode,
    newValue => {
      if (newValue && !referralCode.value) {
        referralCode.value = newValue
      }
    },
    { immediate: true },
  )

  const submitReferral = () => {
    emit('submitReferral', referralCode.value)
  }

  const openCratesInfoModalHandler = async (crates: TRewardTaskResponse['reward']['crate']) => {
    const { useModal } = await import('vue-final-modal')

    const { open, close } = useModal({
      component: CratesInfoModal,
      attrs: {
        crates,
        onClose: () => {
          close()
        },
      },
    })

    open()
  }
</script>

<style lang="scss" src="./BonusesTasksItem.scss" />
