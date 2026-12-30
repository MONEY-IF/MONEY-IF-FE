import glow from '../../assets/home/moa-glow.svg'
import './Room.css'

// 방 그림은 저장소에 없어서 컴퓨터에 따라 없을 수 있다. 없는 그림은 건너뛴다
const images = import.meta.glob<string>('../../assets/room/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

/** 그림 이름과 놓을 자리. 숫자는 Figma 시안의 방(390 x 844)에서 잰 값 그대로다 */
export type RoomItem = [
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
]

type RoomProps = {
  /** 놓을 그림. 뒤에 적은 것이 앞에 보인다 */
  items: RoomItem[]
  className?: string
}

/** 모아의 방. 부모 칸(폭 390, 높이 844 비율)을 가득 채운다. 크기는 부모의 --u를 따른다 */
function Room({ items, className = '' }: RoomProps) {
  return (
    <div className={`room ${className}`}>
      {items.map(([name, x, y, width, height]) => {
        const src = images[`../../assets/room/${name}.svg`]
        if (!src) return null
        return (
          <img
            key={name}
            className={`room__${name}`}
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
      <img className="room__glow" src={glow} alt="" />
    </div>
  )
}

export default Room
