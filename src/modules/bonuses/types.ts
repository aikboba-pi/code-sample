export type TAirdropItemResponse = {
  id: number
  bonusGame: number
  caseID: number
  created: number
  expirationTime: number
  img: string
  name: string
  slug: string
  type: string
}

export const TASK_STATUSES = {
  ACTION: 0,
  CHECKING: 1,
  DONE: 2,
  FAIL: 3,
}

export type TTaskStatuses = (typeof TASK_STATUSES)[keyof typeof TASK_STATUSES]

export type TRewardTaskCrateResponse = {
  slug: string
  img: string
  name: string
}

export type TRewardTaskResponse = {
  id: number
  title: string
  subtitle: string
  descr: string
  img: string | null
  warn: boolean
  status: TTaskStatuses
  buttonType: number
  taskType: number
  url?: string
  lang: Array<string>
  lastCheck?: number
  socNet: 'vk' | 'tg' | 'tw' | 'discord'
  expiration?: number
  reward: {
    sfr: number | null
    crate: TRewardTaskCrateResponse[] | null
  }
}

export type TWelcomeBonuse = {
  slug: string
  bg: string
  canClaim: true
  bgb: string
  name: Record<string, string>
  aid: string
  img: string
  isClaimed: boolean
}

export type TWelcomeBonusesResponse = {
  rewards: Array<TWelcomeBonuse[]>
}

export type TDailyBonusInfoCaseResponse = {
  id: number
  name: string
  color: string
  img: string
  price: number
}

export type TDailyBonusInfoStreakResponse = {
  dailyProgressID: number
  isClaimed: boolean
  canClaim: boolean
  maxClaimedID: number
}

export type TDailyBonusInfoResponse = {
  tryCount: number
  maxTryCount: number
  resetIn: number
  cooldown: number | null
  caseData: Record<string, TDailyBonusInfoCaseResponse>
  dailyStreak: TDailyBonusInfoStreakResponse
}

export type TDailyBonusLiveWinResponse = {
  id: string
  userName: string
  userID: string
  winItem: {
    img: string
    name: string
    price: number
  }
}

export type TDailyBonusStreakAlterRewardResponse = {
  type: number
  value: number
  img: string
}

export enum EDailyBonusStreakType {
  Capsule = 1,
  Reopen = 2,
  OpenNextWeek = 3,
  Sulfur = 4,
  Skin = 5,
}

export type TDailyBonusStreakItemResponse = {
  id: number
  week: number
  day: number
  img: string
  value: number
  lvl: number
  type: EDailyBonusStreakType
  alterReward: TDailyBonusStreakAlterRewardResponse | null
  dailyWagered: number
}

export type TDailyBonusWageredResponse = {
  dayID: number
  current: number
}
