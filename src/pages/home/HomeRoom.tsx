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

/** 모아의 상태마다 달라지는 방. 뒤에 적은 것이 앞에 보인다. 가구는 꾸미기에서 사서 놓으므로 처음에는 없다 */
const ROOM: Record<MoaGrowth['condition'], Item[]> = {
  healthy: [
    ['wall-floor', 0, 0, 390, 844],
    ['window-sunny', 21.5, 253, 133, 156],
  ],
  tired: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-cloudy', 21.5, 253, 133, 156],
    ['dust-tired', 88, 696, 30, 6],
  ],
  dirty: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-rainy', 22, 253, 132, 156],
    ['dust-1', 150, 722, 22, 5],
    ['dust-2', 262, 704, 26, 6],
    ['dust-3', 84, 694, 34, 7],
  ],
}

type HomeRoomProps = {
  condition: MoaGrowth['condition']
}

/** 모아의 방. 창밖 날씨와 먼지가 모아의 상태를 따라간다 */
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
