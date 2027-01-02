const MAN = 10_000
const EOK = 100_000_000

/**
 * 시안 「금액 쓰는 규칙」대로 나눈 [진하게 쓸 앞부분, 작게 쓸 뒷부분].
 * 30만 + 원 / 12만 + 9,600원 / 9,600원 / 1억이 넘으면 만까지만: 1억 2,450만 + 원
 * full이면 1억이 넘어도 끝자리까지: 1억 2,450만 + 3,210원
 */
export function wonParts(won: number, full = false): [string, string] {
  if (won < MAN) return [`${won.toLocaleString('ko-KR')}원`, '']

  const eok = Math.floor(won / EOK)
  const man = Math.floor((won % EOK) / MAN)
  const rest = won % MAN
  const major = [
    eok && `${eok.toLocaleString('ko-KR')}억`,
    man && `${man.toLocaleString('ko-KR')}만`,
  ]
    .filter(Boolean)
    .join(' ')
  return [
    major,
    (eok && !full) || !rest ? '원' : `${rest.toLocaleString('ko-KR')}원`,
  ]
}

/** '만'까지만 써서 안 보이는 끝자리가 있는지 */
export const hasHiddenWon = (won: number) => won >= EOK && won % MAN > 0

/** 30만 원, 12만 9,600원, 9,600원, 1억 2,450만 원 */
export function formatWon(won: number): string {
  return wonParts(won).join(' ').trim()
}

/** 표와 짧은 문장에서는 딱 떨어지는 '원'을 뺀다. 70만, 1만, 9,600원 */
export function shortWon(won: number): string {
  return formatWon(Math.abs(won)).replace(/ 원$/, '')
}
