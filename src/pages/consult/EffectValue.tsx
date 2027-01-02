import type { Effect } from './judgeMock'

/** '이대로 사면'의 오른쪽 값. 바뀌기 전 값과 단위는 연하게 쓴다 */
export default function EffectValue({ from, value, unit }: Effect) {
  return (
    <dd>
      {from && <span>{from} → </span>}
      {value}
      {unit && <span> {unit}</span>}
    </dd>
  )
}
