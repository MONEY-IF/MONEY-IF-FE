// moaEngine.js의 사용법을 TypeScript에 알려주는 파일

/** 엔진 안에서 쓰는 성장 단계 기호: b 아기, k 꼬마, s 청소년, a 어른 */
export type MoaStageCode = 'b' | 'k' | 's' | 'a'

/** 모아 상태: 건강, 지침, 꼬질 */
export type MoaCondition = 'healthy' | 'tired' | 'dirty'

export interface MoaEngine {
  /** 그림을 다 불러오면 끝나는 약속 */
  ready: Promise<void>
  /** 이 브라우저에서 WebGL로 모아를 그릴 수 있는지 */
  supported: boolean
  /** 쓸 수 있는 동작 이름 목록 (예: 'idle', 'wr-cheer', 'k-hero') */
  motionNames: string[]
  /** 동작 재생. 한 번만 하는 동작은 끝나면 기본 동작으로 돌아간다 */
  play(id: string): void
  /**
   * 성장 단계와 상태 정하기. 단계가 바뀌면 그 단계의 기본 동작으로 돌아간다.
   * 상태만 바뀌면 하던 동작은 이어지고 모습만 달라진다
   */
  setLook(stage: MoaStageCode, condition: MoaCondition): void
  /** 기본 동작(상태에 맞는 숨쉬기)으로 돌아가기 */
  rest(): void
  /**
   * 화면의 이 자리를 누른 것으로 치고 그 부위에 맞게 반응하기. 모아 밖이면 아무 일도 없다.
   * 자리를 안 주면 아무 부위나 하나 고른다
   */
  touch(clientX?: number, clientY?: number): void
  /** 가만히 두면 가끔 혼자 하품하거나 긁적일지. 처음에는 꺼져 있다 */
  setLively(on: boolean): void
  pause(): void
  resume(): void
  /** 재생 속도 (0.25 ~ 3) */
  setSpeed(speed: number): void
  getState(): { id: string; time: number; playing: boolean }
  /** 애니메이션을 멈추고 캔버스와 그래픽 메모리를 정리한다 */
  destroy(): void
}

export function createMoaEngine(
  stage: HTMLElement,
  art: Record<string, readonly [number, number, number, number, string]>,
): MoaEngine
