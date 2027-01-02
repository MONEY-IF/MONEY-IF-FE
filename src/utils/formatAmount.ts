const MAN = 10_000
const EOK = 100_000_000

/**
 * 금액을 [크게 쓸 앞부분, 작게 쓸 뒷부분]으로 나눈다. 시안 「금액 쓰는 규칙」을 따른다.
 * 딱 떨어지거나 만 원보다 작으면 뒷부분이 없다. (['30만 원', ''], ['9,600원', ''])
 * 나머지가 있으면 끝자리까지 보여준다. (['12만', '9,600원'])
 * 1억이 넘으면 상담 화면처럼 만까지만 쓴다. (['1억 2,450만 원', ''])
 */
export function splitAmount(won: number): [string, string] {
  if (won < MAN) return [`${won.toLocaleString('ko-KR')}원`, '']

  const eok = Math.floor(won / EOK)
  const man = Math.floor((won % EOK) / MAN)
  const rest = won % MAN
  const parts: string[] = []
  if (eok > 0) parts.push(`${eok.toLocaleString('ko-KR')}억`)
  if (man > 0) parts.push(`${man.toLocaleString('ko-KR')}만`)
  const front = parts.join(' ')

  if (eok > 0 || rest === 0) return [`${front} 원`, '']
  return [front, `${rest.toLocaleString('ko-KR')}원`]
}

/** 나누지 않고 한 줄로 쓴다. (113000 → '11만 3,000원') */
export function formatAmount(won: number): string {
  return splitAmount(won).join(' ').trim()
}
