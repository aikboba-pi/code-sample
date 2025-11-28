import apiService from '@/core/api'
import type { ApiResponse } from '@/core/api/types'
import type {
  TAirdropItemResponse,
  TDailyBonusInfoResponse,
  TDailyBonusLiveWinResponse,
  TDailyBonusStreakItemResponse,
  TDailyBonusWageredResponse,
  TRewardTaskResponse,
  TWelcomeBonusesResponse,
} from '@/core/modules/bonuses'

export const bonusesApi = {
  /**
   * Get list of airdrops
   */
  async getAirdropList(): Promise<ApiResponse<TAirdropItemResponse[]>> {
    try {
      return await apiService.get<TAirdropItemResponse[]>('/user/airdrop/list')
    } catch (error) {
      console.error('[Bonuses API] Error fetching airdrop list:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch airdrop list',
        data: [],
      }
    }
  },

  /**
   * Get list of reward tasks
   */
  async getRewardTasksList(): Promise<ApiResponse<TRewardTaskResponse[]>> {
    try {
      return await apiService.get<TRewardTaskResponse[]>('/rewardTasks/getList')
    } catch (error) {
      console.error('[Bonuses API] Error fetching reward tasks list:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch reward tasks list',
        data: [],
      }
    }
  },

  /**
   * Check reward task status
   */
  async checkRewardTaskStatus(id: number): Promise<ApiResponse> {
    try {
      return await apiService.post('/rewardTasks/check', { id })
    } catch (error) {
      console.error('[Bonuses API] Error checking reward task status:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to check reward task status',
      }
    }
  },

  /** Получить полную информацию о доступных приветственных кейсах и бонусах
   * с учетом реферальной системы, Discord статуса и персонального типа наград пользователя */
  async getWelcomeBonusInfo(): Promise<ApiResponse<TWelcomeBonusesResponse>> {
    try {
      return await apiService.post('/rewards/welcomeBonus/getInfo')
    } catch (error) {
      console.error('[Bonuses API] Error fetching welcome bonus info:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch welcome bonus info',
      }
    }
  },

  /**
   * Получение сведений о ежедневных бонусах
   */
  async getDailyBonusInfo(): Promise<ApiResponse<TDailyBonusInfoResponse | null>> {
    try {
      return await apiService.get<TDailyBonusInfoResponse>('/rewards/dailyBonus/cardInfo')
    } catch (error) {
      console.error('[Bonuses API] Error fetching daily bonus info:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch daily bonus info',
        data: null,
      }
    }
  },

  /**
   * Получить ленту крупных выигрышей
   */
  async getDailyBonusLiveWin(): Promise<ApiResponse<TDailyBonusLiveWinResponse[]>> {
    try {
      return await apiService.get<TDailyBonusLiveWinResponse[]>('/rewards/dailyBonus/liveWin')
    } catch (error) {
      console.error('[Bonuses API] Error fetching daily bonus live win:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch daily bonus live win',
        data: [],
      }
    }
  },

  /**
   * Открыть карточку ежедневного бонуса и получить награду.
   * Требует соблюдения кулдауна и наличия доступных попыток
   */
  async sendDailyBonusCardClaim(id: number): Promise<ApiResponse<TDailyBonusLiveWinResponse[]>> {
    try {
      return await apiService.post<TDailyBonusLiveWinResponse[]>('/rewards/dailyBonus/cardClaim', {
        cardID: id,
      })
    } catch (error) {
      console.error('[Bonuses API] Error sending daily bonus card claim:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to send daily bonus card claim',
        data: [],
      }
    }
  },

  /**
   * Получить полный список наград за ежедневные стрики (посещение сайта подряд)
   */
  async getDailyBonusStreakList(): Promise<ApiResponse<TDailyBonusStreakItemResponse[]>> {
    try {
      return await apiService.get<TDailyBonusStreakItemResponse[]>('/rewards/dailyBonus/streakList')
    } catch (error) {
      console.error('[Bonuses API] Error fetching daily bonus streak list:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to fetch daily bonus streak list',
        data: [],
      }
    }
  },

  /**
   * Получить награду за ежедневный стрик.
   * Требует открытия хотя бы одной карточки в этот день и соответствия уровню
   */
  async sendDailyBonusStreakClaim(): Promise<ApiResponse> {
    try {
      return await apiService.post('/rewards/dailyBonus/streakClaim')
    } catch (error) {
      console.error('[Bonuses API] Error sending daily bonus streak claim:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to send daily bonus streak claim',
      }
    }
  },

  /**
   * Получить информацию о текущем прогрессе ставок за день для специального дня стрика (день 28),
   * который требует определенную сумму ставок
   */
  async getDailyBonusCurrentWagered(): Promise<ApiResponse<TDailyBonusWageredResponse>> {
    try {
      return await apiService.get('/rewards/dailyBonus/getCurrentWagered')
    } catch (error) {
      console.error('[Bonuses API] Error fetching daily bonus current wagered:', {
        error,
        timestamp: new Date().toISOString(),
      })
      return {
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Failed to fetch daily bonus current wagered',
      }
    }
  },
}
