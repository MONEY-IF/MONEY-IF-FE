import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'

/** 시안에 그림이 있는 물건만. 나머지는 그림 자리를 비워 둔다 */
export const ITEM_ICONS: Record<string, string> = {
  헤드폰: headphone,
  운동화: shoe,
  여행: bag,
}
