import { useContext } from 'react'
import Bubble from './Bubble'
import Composer from './Composer'
import { RESULTS } from './decisionMock'
import { formatWon } from './formatWon'
import HistoryButton from './HistoryButton'
import { ITEM_ICONS } from './itemIcons'
import { SideContext } from './sideContext'
import { today } from './todayMock'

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
              {ITEM_ICONS[item] ? <img src={ITEM_ICONS[item]} alt="" /> : <i />}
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
