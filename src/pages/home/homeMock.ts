// 홈 API가 나오기 전까지 쓰는 가짜 데이터. API 모양이 정해지면 맞춰서 바꾼다.
import type { NavInfo } from '../../components/nav/NavMenu'

/** 이번 달 저축 목표. 금액은 원 단위이고, 계산은 모두 서버가 한다 */
export type SavingGoal = {
  goal: number
  saved: number
  /** 목표까지 남은 금액. 다 모았으면 0 */
  remaining: number
  /** 지킴률(%). 33.33처럼 소수로 올 수 있다 */
  percent: number
}

export const mockSavingGoal: SavingGoal = {
  goal: 300_000,
  saved: 180_000,
  remaining: 120_000,
  percent: 60,
}

/** 도토리 개수와 지금까지 모은 경험치(하트) */
export const mockCounters = { acorns: 120, experience: 244 }

/** 모아의 성장 단계와 상태. 정산 때만 바뀌고, 저축을 기록해도 바로 오르지 않는다 */
export type MoaGrowth = {
  stage: 'baby' | 'kid' | 'teen' | 'adult'
  /** 다음 단계까지 얼마나 왔는지(%). 어른 모아는 100 */
  percent: number
  condition: 'healthy' | 'tired' | 'dirty'
}

export const mockMoaGrowth: MoaGrowth = {
  stage: 'kid',
  percent: 72,
  condition: 'healthy',
}

/**
 * 다음 저축일. 저축일이 지나면 서버가 바로 다음 저축일로 넘겨줘서 지난 날은 없다.
 * COUNTDOWN 며칠 남음 / TODAY 오늘 / COMPLETED 목표를 다 채움 / HIDDEN 쉬는 기간
 */
export type SavingDay = {
  status: 'COUNTDOWN' | 'TODAY' | 'COMPLETED' | 'HIDDEN'
  daysLeft: number
}

/** 홈 오른쪽 바로가기에 보여줄 소식 */
export type HomeNews = {
  hasNewNotification: boolean
  /** 저축 목표가 없으면 null */
  savingDay: SavingDay | null
  hasNewLetter: boolean
  hasMission: boolean
}

export const mockHomeNews: HomeNews = {
  hasNewNotification: true,
  savingDay: { status: 'COUNTDOWN', daysLeft: 3 },
  hasNewLetter: true,
  hasMission: false,
}

/** PC 왼쪽 메뉴에만 쓰는 값 (이름, 로그인 방법, 새 소식 수, 저축일 날짜) */
export type HomePcMenu = Omit<NavInfo, keyof typeof mockCounters>

export const mockPcMenu: HomePcMenu = {
  name: '도토리',
  loginMethod: 'kakao',
  newNotifications: 2,
  newLetters: 1,
  missions: 0,
  savingDay: { date: '2026-11-15', status: 'COUNTDOWN', daysLeft: 3 },
}

/** 처음 온 사람이 할 일 두 가지. 끝냈으면 true */
export type StartGuide = {
  /** 첫 저축 기록하기 */
  recorded: boolean
  /** 모아에게 물어보기 (첫 소비 상담) */
  consulted: boolean
}

/** 홈 화면에 필요한 값을 모두 모은 것 */
export type HomeData = {
  /** 저축 목표를 아직 정하지 않았으면 null */
  goal: SavingGoal | null
  counters: typeof mockCounters
  growth: MoaGrowth
  news: HomeNews
  /** 오늘 소비 상담을 더 할 수 있는지 (하루 3번) */
  canConsult: boolean
  /** 시작 가이드를 다 끝냈으면 null */
  startGuide: StartGuide | null
  pcMenu: HomePcMenu
}

export const mockHome: HomeData = {
  goal: mockSavingGoal,
  counters: mockCounters,
  growth: mockMoaGrowth,
  news: mockHomeNews,
  canConsult: true,
  startGuide: null,
  pcMenu: mockPcMenu,
}

/** 가입하고 처음 들어온 홈 */
export const mockFirstHome: HomeData = {
  goal: { goal: 300_000, saved: 0, remaining: 300_000, percent: 0 },
  counters: { acorns: 0, experience: 0 },
  growth: { stage: 'baby', percent: 0, condition: 'healthy' },
  news: { ...mockHomeNews, hasNewNotification: false, hasNewLetter: false },
  canConsult: true,
  startGuide: { recorded: false, consulted: false },
  pcMenu: { ...mockPcMenu, newNotifications: 0, newLetters: 0, missions: 2 },
}

/** 저축 목표를 정하지 않은 홈 */
export const mockNoGoalHome: HomeData = {
  ...mockFirstHome,
  goal: null,
  news: { ...mockFirstHome.news, savingDay: null },
  startGuide: null,
  pcMenu: { ...mockFirstHome.pcMenu, missions: 0, savingDay: null },
}
