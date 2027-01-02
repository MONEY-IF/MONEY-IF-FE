import type { MoaGrowth } from '../home/homeMock'

/** 성장 단계와 단계마다 필요한 경험치 (정책 4-06) */
export const STAGES: { id: MoaGrowth['stage']; name: string; from: number }[] =
  [
    { id: 'baby', name: '아기 모아', from: 0 },
    { id: 'kid', name: '꼬마 모아', from: 100 },
    { id: 'teen', name: '청소년 모아', from: 300 },
    { id: 'adult', name: '어른 모아', from: 600 },
  ]
