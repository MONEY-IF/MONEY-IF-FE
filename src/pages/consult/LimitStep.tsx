import { useContext } from 'react'
import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'
import Bubble from './Bubble'
import Composer from './Composer'
import { RESULTS } from './decisionMock'
import { formatWon } from './formatWon'
import HistoryButton from './HistoryButton'
import { SideContext } from './sideContext'
import { today } from './todayMock'

/** 시안에 그림이 있는 물건만. 나머지는 그림 자리를 비워 둔다 */
const ICONS: Record<string, string> = {
  헤드폰: headphone,
  운동화: shoe,
  여행: bag,
}

/** 하루 3번을 다 쓴 날 다시 들어왔을 때 */
export default function LimitStep({
  onOpenHistory,
}: {
  /** [이전 대화]를 눌렀을 때 */
  onOpenHistory: () => void
}) {
  const side = useContext(SideContext)
  return (
    <>
      <Bubble>오늘은 세 번 다 봤어</Bubble>
      <Bubble>내일 또 물어봐!</Bubble>

      <section className="consult-card consult-examples consult-today">
        <h2 className="consult-card__title">오늘 같이 본 고민</h2>
        <ul>
          {today.map(({ item, amount, decision }, i) => (
            <li key={i}>
              {ICONS[item] ? <img src={ICONS[item]} alt="" /> : <i />}
              <span>
                {item} {formatWon(amount)}
              </span>
              {decision && <em>{RESULTS[decision]}</em>}
            </li>
          ))}
        </ul>
      </section>

      {!side && (
        <>
          <HistoryButton onClick={onOpenHistory} />
          <Composer locked />
        </>
      )}
    </>
  )
}
