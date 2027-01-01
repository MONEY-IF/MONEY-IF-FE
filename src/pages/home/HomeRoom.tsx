import Room, { type RoomItem } from '../../components/room/Room'
import type { MoaGrowth } from './homeMock'
import './HomeRoom.css'

// 처음 방에는 무료로 받는 러그, 창문, 화분만 있다. 나머지 가구는 꾸미기에서 사서 놓는다
const RUG: RoomItem = ['rug', 30, 612, 330, 84]

/** 모아의 상태마다 달라지는 방. 뒤에 적은 것이 앞에 보인다 */
const ROOM: Record<MoaGrowth['condition'], RoomItem[]> = {
  healthy: [
    ['wall-floor', 0, 0, 390, 844],
    ['window-sunny', 22, 253, 132, 156],
    RUG,
    ['plant', 20, 652, 50, 78],
  ],
  tired: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-cloudy', 22, 253, 132, 156],
    RUG,
    ['dust-tired', 88, 696, 30, 6],
    ['plant', 20, 652, 50, 78],
  ],
  dirty: [
    ['wall-floor-dim', 0, 0, 390, 844],
    ['window-rainy', 22, 253, 132, 156],
    RUG,
    ['dust-1', 150, 722, 22, 5],
    ['dust-2', 262, 704, 26, 6],
    ['dust-3', 84, 694, 34, 7],
    ['plant-wilted', 19.8, 652, 50.2, 78],
  ],
}

type HomeRoomProps = {
  condition: MoaGrowth['condition']
}

/** 모아의 방. 창밖 날씨와 화분, 먼지가 모아의 상태를 따라간다 */
function HomeRoom({ condition }: HomeRoomProps) {
  return <Room className={`home-room--${condition}`} items={ROOM[condition]} />
}

export default HomeRoom
