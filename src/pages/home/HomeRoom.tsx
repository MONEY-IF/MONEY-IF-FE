import glow from '../../assets/home/moa-glow.svg'
import type { MoaGrowth } from './homeMock'
import './HomeRoom.css'

// 방 그림은 저장소에 없어서 컴퓨터에 따라 없을 수 있다. 없는 그림은 건너뛴다
const images = import.meta.glob<string>('../../assets/room/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

/** 그림 이름과 놓을 자리. 숫자는 Figma 홈 시안(390 x 844)에서 잰 값 그대로다 */
type Item = [name: string, x: number, y: number, width: number, height: number]

const SHELF: Item = ['shelf', 296, 326, 92, 150]
const RUG: Item = ['rug', 30, 612, 330, 84]
const SOFA: Item = ['sofa', 290, 492, 114, 94]
const BASKET: Item = ['basket', 312, 646, 74, 56]
const GARLAND: Item = ['garland', -67, 420, 162, 40]

/** 모아의 상태마다 달라지는 방. 뒤에 적은 것이 앞에 보인다 */
const ROOM: Record<MoaGrowth['condition'], Item[]> = {
  healthy: [
    ['wall-floor', 0, 0, 390, 844],
    ['window-sunny', 21.5, 253, 133, 156],
    ['frame', 208, 308, 56, 74],
    SHELF,
    RUG,
    SOFA,
    ['table', 6, 521.5, 82, 98.5],
    BASKET,
    ['plant', 20, 652, 50, 78],
    GARLAND,
  ],
  tired: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-cloudy', 21.5, 253, 133, 156],
    ['frame', 208, 308, 56, 74],
    SHELF,
    RUG,
    ['dust-tired', 88, 696, 30, 6],
    SOFA,
    ['table-wilted', 6, 521.5, 82, 98.5],
    BASKET,
    ['plant', 20, 652, 50, 78],
    GARLAND,
  ],
  dirty: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-rainy', 22, 253, 132, 156],
    ['frame-dirty', 200.3, 311.1, 56, 74],
    SHELF,
    RUG,
    ['dust-1', 150, 722, 22, 5],
    ['dust-2', 262, 704, 26, 6],
    ['dust-3', 84, 694, 34, 7],
    SOFA,
    ['table-wilted', 6, 521.5, 82, 98.5],
    BASKET,
    ['plant-wilted', 19.8, 652, 50.2, 78],
    GARLAND,
  ],
}

type HomeRoomProps = {
  condition: MoaGrowth['condition']
}

/** 모아의 방. 창밖 날씨와 화분, 먼지가 모아의 상태를 따라간다 */
function HomeRoom({ condition }: HomeRoomProps) {
  return (
    <div className={`home-room home-room--${condition}`}>
      {ROOM[condition].map(([name, x, y, width, height]) => {
        const src = images[`../../assets/room/${name}.svg`]
        if (!src) return null
        return (
          <img
            key={name}
            className={`home-room__${name}`}
            src={src}
            alt=""
            style={{
              left: `calc(${x} * var(--u))`,
              top: `calc(${y} * var(--u))`,
              width: `calc(${width} * var(--u))`,
              height: `calc(${height} * var(--u))`,
            }}
          />
        )
      })}
      <img className="home-room__glow" src={glow} alt="" />
    </div>
  )
}

export default HomeRoom
