const MAN = 10_000
const EOK = 100_000_000

/**
 * 금액을 만·억 단위로 짧게 바꾼다. 홈, 버튼, 안내 글에서 쓴다.
 * 만 원보다 작은 돈은 반올림하지 않고 뺀다. (187000 → '18만 원', 125000000 → '1억 2,500만 원')
 * 전체가 만 원보다 작으면 '0만 원'이 되지 않게 숫자 그대로 보여준다. (5000 → '5,000원')
 */
export function formatAmount(won: number): string {
  if (won < MAN) return `${won.toLocaleString('ko-KR')}원`

  const eok = Math.floor(won / EOK)
  const man = Math.floor((won % EOK) / MAN)
  const parts: string[] = []
  if (eok > 0) parts.push(`${eok.toLocaleString('ko-KR')}억`)
  if (man > 0) parts.push(`${man.toLocaleString('ko-KR')}만`)
  return `${parts.join(' ')} 원`
}
