// 이전 대화 API가 나올 때까지 쓰는 목 데이터. 결정까지 끝낸 상담만 브라우저에 저장한다
import { FUNDS, START_FUNDS, TODAY } from './consultMock'
import { addDays, daysBetween } from './dates'
import type { Decision } from './decisionMock'
import { calculate, type Verdict } from './judgeMock'

/** 결정까지 끝낸 상담. 보기만 하고 고칠 수 없다 */
export type PastChat = {
  id: number
  question: string
  verdict: Verdict
  decision: Decision['kind']
}

/** 로그아웃을 만들면 이것도 지운다 */
const KEY = 'consult-history-v1'
/** 상담한 날부터 7일 동안 보관한다 */
const KEEP_DAYS = 7

/** 이 날까지 볼 수 있다 */
export const lastDayOf = (chat: PastChat) =>
  addDays(chat.verdict.date, KEEP_DAYS)

/** 시안의 예시. 그날 계산한 것처럼 보이게 앞날을 같은 잔액으로 채운다 */
function example(
  no: number,
  date: string,
  item: string,
  amount: number,
  decision: Decision['kind'],
  balance = 900_000,
): PastChat {
  const now = { ...FUNDS }
  Object.assign(FUNDS, START_FUNDS)
  const verdict = calculate({ item, amount, date: TODAY }, balance, null)
  Object.assign(FUNDS, now)

  const { skip, buy, paydays } = verdict.forecast
  const before = daysBetween(date, TODAY)
  const fill = (list: number[]) => [...Array(before).fill(list[0]), ...list]
  return {
    id: no,
    question: `${item} ${amount / 10_000}만 원 사도 돼?`,
    decision,
    verdict: {
      ...verdict,
      no: String(no).padStart(4, '0'),
      date,
      forecast: {
        buyDate: date,
        skip: fill(skip),
        buy: fill(buy),
        paydays: paydays.map((day) => day + before),
      },
      others: [],
    },
  }
}

const examples = () => [
  example(6, '2026-11-11', '헤드폰', 300_000, 'skip'),
  example(5, '2026-11-10', '공연 티켓', 80_000, 'buy'),
  example(4, '2026-11-08', '운동화', 120_000, 'skip'),
  example(3, '2026-11-06', '겨울 코트', 400_000, 'skip', 500_000),
]

function read(): PastChat[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** 결정을 저장한 상담을 남긴다 */
export function keepChat(chat: Omit<PastChat, 'id'>) {
  try {
    const chats = [{ ...chat, id: Date.now() }, ...read()]
    localStorage.setItem(KEY, JSON.stringify(chats))
  } catch {
    // 저장이 막힌 브라우저에서는 이전 대화에 남지 않는다
  }
}

/** 최근 상담부터. 7일이 지난 것은 뺀다 */
export async function loadHistory(): Promise<PastChat[]> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  return [...read(), ...examples()].filter((chat) => lastDayOf(chat) >= TODAY)
}
