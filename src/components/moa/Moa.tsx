import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  type Ref,
} from 'react'
import { MOA_ART, missingParts } from './moaArt'
import {
  createMoaEngine,
  type MoaCondition,
  type MoaEngine,
} from './moaEngine.js'
import './Moa.css'

/** 성장 단계: 아기, 꼬마, 청소년, 어른 */
export type MoaStage = 'baby' | 'kid' | 'teen' | 'adult'

/** 모아 상태: 건강, 지침, 꼬질 */
export type { MoaCondition }

/**
 * 단계별 동작. 각 목록의 첫 번째가 기본 동작(숨쉬기)이다.
 * 지침·꼬질은 condition으로 고르므로 여기에 넣지 않는다. 어떤 동작이든 세 상태에서 모두 쓸 수 있다.
 * 목표를 채웠을 때의 만세는 네 단계 모두 '기운 반짝'(wr-cheer)이다.
 */
export const MOA_MOTIONS = {
  baby: [
    'b-idle', // 기본 대기
    'b-look', // 두리번 탐험
    'b-suck', // 쪽쪽이 쪽쪽 (반복)
    'b-crawl', // 아장아장 걷기 (반복)
    'b-play', // 씰룩 폴짝
    'b-roll', // 까르르 웃기
    'b-tap', // 배 톡톡
    'b-sleep', // 새근새근 잠 (반복)
    'b-wr-cheer', // 기운 반짝 (목표 달성 만세)
  ],
  kid: [
    'k-idle', // 기본 대기
    'k-greet', // 인사하기
    'k-hero', // 히어로 포즈
    'k-run', // 망토 달리기 (반복)
    'k-fly', // 슈퍼 점프
    'k-badge', // 방패 자랑
    'k-try', // 끙차 도전
    'k-cheer', // 해냈다!
    'k-sleep', // 잠자기 (반복)
    'k-wr-cheer', // 기운 반짝 (목표 달성 만세)
  ],
  teen: [
    's-idle', // 기본 대기
    's-greet', // 인사하기
    's-walk', // 등교하기 (반복)
    's-write', // 용돈 기입장 쓰기
    's-think', // 계획 세우기
    's-raise', // 저요! 손들기
    's-coin', // 동전 톡 받기
    's-ribbon', // 리본 고쳐 매기
    's-cheer', // 목표 달성!
    's-sleep', // 꾸벅꾸벅 (반복)
    's-wr-cheer', // 기운 반짝 (목표 달성 만세)
  ],
  adult: [
    'idle', // 기본 대기
    'greet', // 인사하기
    'walk', // 통통 걷기 (반복)
    'jump', // 점프
    'hug', // 도토리 꼭 안기
    'collect', // 도토리 줍기
    'celebrate', // 저축 성공!
    'sleep', // 잠자기 (반복)
    'wake', // 일어나기
    'tail', // 꼬리 살랑
    'ears', // 귀 쫑긋
    'wr-cheer', // 기운 반짝 (목표 달성 만세)
  ],
} as const

export type MoaMotion = (typeof MOA_MOTIONS)[MoaStage][number]

/** 동작 이름으로 단계 찾기 */
const stageOf = (motion: string) =>
  (Object.keys(MOA_MOTIONS) as MoaStage[]).find((s) =>
    (MOA_MOTIONS[s] as readonly string[]).includes(motion),
  )

const STAGE_CODE = { baby: 'b', kid: 'k', teen: 's', adult: 'a' } as const
const STAGE_NAME = {
  baby: '아기',
  kid: '꼬마',
  teen: '청소년',
  adult: '어른',
} as const
const CONDITION_NAME = { healthy: '', tired: '지친 ', dirty: '꼬질꼬질한 ' }

if (import.meta.env.DEV && missingParts.length > 0)
  console.warn(
    `모아: 그림 ${missingParts.length}장이 없어서 빈 칸으로 보여요 (src/components/moa/README.md 참고)`,
  )

/** 모아를 누르게 할 때 ref로 받는 것 */
export interface MoaHandle {
  /**
   * 화면의 이 자리를 누른 것으로 치고 머리, 볼, 귀, 배, 꼬리, 손, 발 중 그 부위에 맞게 반응한다.
   * 자리를 안 주면(키보드로 눌렀을 때) 아무 부위나 하나 고른다.
   * motion을 하는 중에는 반응하지 않는다.
   */
  touch: (at?: { x: number; y: number }) => void
}

interface MoaProps {
  stage?: MoaStage
  /** 상태. 무슨 동작을 하든 지침은 지친 눈과 처진 자세, 꼬질은 흙과 나뭇잎이 이어진다 */
  condition?: MoaCondition
  /**
   * 재생할 동작. 바뀔 때마다 재생한다.
   * 한 번만 하는 동작은 끝나면 기본 동작으로 돌아가고 onMotionEnd가 불린다.
   * 같은 동작을 다시 하려면 onMotionEnd에서 motion을 비웠다가 다시 넣는다.
   * 비우면(undefined) 기본 동작으로 돌아간다.
   */
  motion?: MoaMotion
  /** 한 번만 하는 동작이 끝났을 때 (반복 동작은 끝나지 않는다) */
  onMotionEnd?: (motion: MoaMotion) => void
  /** 가만히 두면 가끔 혼자 하품하거나 긁적일지 */
  lively?: boolean
  ref?: Ref<MoaHandle>
  className?: string
}

/**
 * 모아 캐릭터. 배경이 투명해서 어느 화면 위에든 올릴 수 있다.
 * 크기는 감싸는 칸에 맞춰지고, 기본 비율은 가로 1420 : 세로 1600이다.
 */
function Moa({
  stage = 'adult',
  condition = 'healthy',
  motion,
  onMotionEnd,
  lively = false,
  ref,
  className,
}: MoaProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<MoaEngine | null>(null)

  // 누른 반응이나 혼자 하는 동작이 끝난 것은 알리지 않는다
  const handleEnd = useEffectEvent((id: MoaMotion) => {
    if (id === motion) onMotionEnd?.(id)
  })

  // 화면이 시킨 동작은 끝까지 한다. 중간에 끊기면 끝났다는 신호가 오지 않는다
  useImperativeHandle(
    ref,
    () => ({
      touch: (at) => {
        if (!motion) engineRef.current?.touch(at?.x, at?.y)
      },
    }),
    [motion],
  )

  // 화면에 나타날 때 엔진을 만들고, 사라질 때 정리한다
  useEffect(() => {
    const box = boxRef.current!
    const engine = createMoaEngine(box, MOA_ART)
    engineRef.current = engine
    const onComplete = (e: Event) =>
      handleEnd((e as CustomEvent<{ id: MoaMotion }>).detail.id)
    box.addEventListener('moa:complete', onComplete)
    return () => {
      box.removeEventListener('moa:complete', onComplete)
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  // 성장 단계가 바뀌면 그 단계의 기본 동작으로 돌아간다
  useEffect(() => {
    engineRef.current?.setLook(STAGE_CODE[stage], condition)
  }, [stage, condition])

  useEffect(() => {
    engineRef.current?.setLively(lively)
  }, [lively])

  // 동작이 바뀌면 재생한다. 지금 단계에 없는 동작은 무시한다
  // (그대로 틀면 엔진이 그 동작의 단계로 몰래 바꿔버린다)
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    // motion을 비우면 기본 동작으로 돌아간다 (반복 동작 멈추기)
    if (!motion) {
      engine.rest()
      return
    }
    // 동작 이름 앞의 단계 기호: b-, k-, s-, 어른은 없음
    const { id } = engine.getState()
    const now = id[1] === '-' ? id[0] : 'a'
    if (STAGE_CODE[stageOf(motion) ?? 'adult'] !== now) {
      console.warn(`모아: '${motion}'은(는) 지금 단계의 동작이 아니에요`)
      return
    }
    engine.play(motion)
  }, [motion])

  return (
    <div
      ref={boxRef}
      className={className ? `moa ${className}` : 'moa'}
      role="img"
      aria-label={`${CONDITION_NAME[condition]}${STAGE_NAME[stage]} 모아`}
    />
  )
}

export default Moa
