import type { Ask, Plan } from './consultMock'
import type { Verdict } from './judgeMock'

export type Step =
  | 'ask'
  | 'thinking'
  | 'confirm'
  | 'duplicate'
  | 'funds'
  | 'loading'
  | 'failed'
  | 'result'

/** 질문 하나에서 판정까지. 채팅방에는 여러 개가 이어진다 */
export type Round = {
  question: string
  /** 처음 하는 상담인지. 아니면 잔액만 다시 확인한다 */
  first: boolean
  /** 가입하고 처음 해보는 '첫 판정'인지 */
  intro: boolean
  ask: Ask | null
  /** 말에 금액이 없어서 되물었는지 */
  asksAmount: boolean
  /** 첫 판정에서 아직 안 적었으면 null */
  balance: number | null
  /** 마지노선. 통장에 꼭 남길 돈 */
  keep: number
  /** 계산에 쓰는 일정 */
  plans: Plan[]
  /** 같은 소비라고 답한 적어 둔 일정 */
  same: Plan | null
  verdict: Verdict | null
}

export type Turn = { round: number; step: Step }

type Chat = { turns: Turn[]; rounds: Round[] }
/** at은 마지막으로 답하거나 버튼을 누른 시각 */
type SavedChat = Chat & { at: number }

/** 저장하는 모양이 바뀌면 숫자를 올린다. 예전 모양은 불러오지 않는다 */
const KEY = 'consult-chat-v5'
const KEEP_MS = 30 * 60 * 1000

function read(): SavedChat | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved?.turns?.length && saved.rounds?.length ? saved : null
  } catch {
    return null
  }
}

function write(chat: SavedChat) {
  try {
    localStorage.setItem(KEY, JSON.stringify(chat))
  } catch {
    // 저장이 막힌 브라우저에서는 이어지지 않을 뿐 상담은 그대로 할 수 있다
  }
}

/** 결정 저장, 나갈래, 로그아웃 때 부른다 */
export function clearChat() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 저장이 막힌 브라우저
  }
}

/** 저장한 대화가 있는데 30분이 지났는지 */
export function isChatExpired() {
  const saved = read()
  return !!saved && !(Date.now() - saved.at < KEEP_MS)
}

/** 이어갈 대화. 30분이 지났거나 읽을 수 없으면 지우고 null */
export function loadChat(): Chat | null {
  const saved = read()
  if (saved && !isChatExpired()) return saved
  clearChat()
  return null
}

/** 대화를 저장한다. 시각은 그대로 둬서 판정이 도착한 것만으로는 30분이 늘지 않는다 */
export function saveChat({ turns, rounds }: Chat) {
  write({ turns, rounds, at: read()?.at ?? Date.now() })
}

/** 답하거나 버튼을 누를 때마다 30분을 다시 센다 */
export function touchChat() {
  const saved = read()
  if (saved) write({ ...saved, at: Date.now() })
}
