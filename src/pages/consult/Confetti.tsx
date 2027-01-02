import type { CSSProperties } from 'react'
import acorn from '../../assets/consult/acorn.svg'

const COLORS = ['#ff9138', '#ffd9a0', '#c2b0f0', '#9cc987', '#f7b3c2']

/** 조각마다 날아가는 방향과 속도. 일곱 개 중 하나는 도토리다 */
const PIECES = Array.from({ length: 34 }, (_, i) => {
  // 0~1 사이로 고르게 흩어진 값. 둘이 서로 맞물리지 않는 수라야 한 줄로 늘어서지 않는다
  const spread = (i * 0.755) % 1
  const far = (i * 0.57) % 1
  const angle = -Math.PI / 2 + (spread - 0.5) * 2.6
  const distance = 90 + far * 120
  return {
    isAcorn: i % 7 === 0,
    style: {
      '--x': `${Math.cos(angle) * distance}px`,
      '--y': `${Math.sin(angle) * distance}px`,
      '--spin': `${(far - 0.5) * 900}deg`,
      '--color': COLORS[i % COLORS.length],
      animationDuration: `${1500 + spread * 500}ms`,
    } as CSSProperties,
  }
})

/** 도토리를 받을 때 아이콘 자리에서 한 번 터진다 */
export default function Confetti() {
  return (
    <div className="consult-confetti" aria-hidden="true">
      {PIECES.map(({ isAcorn, style }, i) =>
        isAcorn ? (
          <img key={i} src={acorn} alt="" style={style} />
        ) : (
          <i key={i} style={style} />
        ),
      )}
    </div>
  )
}
