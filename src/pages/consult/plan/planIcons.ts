import type { Plan } from '../consultMock'

/** 일정 아이콘 30개. 전체보기에 나오는 순서다 */
export const PLAN_ICONS = {
  salary: '월급',
  allowance: '용돈',
  income: '수입',
  goal: '저축 목표',
  gift: '선물',
  meal: '식비',
  cafe: '카페',
  snack: '간식',
  living: '생활비',
  beer: '모임',
  home: '월세',
  utility: '공과금',
  phone: '통신비',
  subscription: '구독',
  insurance: '보험',
  bus: '교통비',
  car: '자동차',
  card: '카드값',
  hospital: '병원',
  scissors: '미용',
  clothes: '옷',
  exercise: '운동',
  movie: '영화',
  game: '게임',
  trip: '여행',
  book: '공부',
  laptop: '노트북',
  pet: '반려동물',
  event: '경조사',
  bill: '지출',
} as const

export type PlanIcon = keyof typeof PLAN_ICONS

/** 아이콘을 고르지 않은 일정 */
export const KIND_ICONS: Record<Plan['kind'], PlanIcon> = {
  income: 'income',
  saving: 'goal',
  trip: 'trip',
  living: 'living',
}

export const ALL_ICONS = Object.keys(PLAN_ICONS) as PlanIcon[]

/** 자주 써요. 시안에 보이는 것까지만 넣었다. 나머지는 디자이너에게 확인하고 추가한다 */
export const COMMON_ICONS: Record<'out' | 'in' | 'upcoming', PlanIcon[]> = {
  out: ['meal', 'cafe', 'subscription', 'home', 'bus'],
  in: ['salary', 'allowance', 'income', 'book'],
  upcoming: ['gift', 'trip', 'event', 'clothes'],
}

const files = import.meta.glob<string>('../../../assets/plan/*.svg', {
  eager: true,
  import: 'default',
})

export function planIconImage(icon: PlanIcon): string {
  return files[`../../../assets/plan/${icon}.svg`]
}
