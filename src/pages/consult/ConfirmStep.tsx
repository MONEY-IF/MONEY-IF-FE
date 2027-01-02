import { useRef, useState } from 'react'
import calendar from '../../assets/consult/calendar.svg'
import coin from '../../assets/consult/coin.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Bubble from './Bubble'
import Calendar from './Calendar'
import { TODAY, type Ask } from './consultMock'
import { monthDay } from './dates'
import { Guide } from './FirstGuide'
import { LAST_DATE } from './judgeMock'
import Sheet from './Sheet'
import SidePart, { SideFunds, SideOnly, SideSay } from './SidePart'

type ConfirmStepProps = {
  /** 첫 판정인지 */
  intro: boolean
  ask: Ask
  /** 말에 금액이 없어서 되묻는지. 금액을 채워도 이미 한 말은 바뀌지 않는다 */
  asksAmount: boolean
  balance: number
  keep: number
  onChange: (ask: Ask) => void
  onConfirm: () => void
}

/** '2026-11-12' → '오늘 (11/12)', 다른 날이면 '11/19' */
function dateLabel(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return date === TODAY ? `오늘 (${month}/${day})` : `${month}/${day}`
}

/** 3-2 내용 확인. 할부는 3순위라 결제 방법 줄을 두지 않는다 */
export default function ConfirmStep({
  intro,
  ask,
  asksAmount,
  balance,
  keep,
  onChange,
  onConfirm,
}: ConfirmStepProps) {
  const itemRef = useRef<HTMLInputElement>(null)
  const noAmount = !ask.amount
  /** 달력에서 고르는 중인 날. null이면 달력을 닫은 상태 */
  const [picking, setPicking] = useState<string | null>(null)

  return (
    <>
      <Bubble>
        {asksAmount ? '얼마인지만 더 알려 줘' : '이렇게 이해했어. 맞아?'}
      </Bubble>

      <SidePart tag="이해한 내용">
        <div className="consult-card consult-confirm">
          <label className="consult-confirm__wide">
            무엇을
            <span className="consult-field">
              <input
                ref={itemRef}
                type="text"
                maxLength={40}
                value={ask.item}
                onChange={(e) => onChange({ ...ask, item: e.target.value })}
              />
            </span>
          </label>
          <label>
            얼마
            <span
              className={
                noAmount
                  ? 'consult-field consult-field--empty'
                  : 'consult-field'
              }
            >
              <img src={coin} alt="" />
              <AmountInput
                label="얼마"
                placeholder="얼마야?"
                value={ask.amount}
                onChange={(amount) => onChange({ ...ask, amount })}
              />
            </span>
          </label>
          <label>
            언제
            <span className="consult-field consult-date">
              <img src={calendar} alt="" />
              <span aria-hidden="true">{dateLabel(ask.date)}</span>
              <button
                type="button"
                aria-label={`언제, ${dateLabel(ask.date)}`}
                onClick={() => setPicking(ask.date)}
              />
            </span>
          </label>
        </div>

        {intro ? (
          <SideOnly>
            <Guide now={0} />
            <SideSay>
              {noAmount ? (
                '얼마인지 적으면 계산할 수 있어'
              ) : (
                <>
                  맞으면 다음은 내 돈이야
                  <br />
                  통장 잔액만 알려 줘
                </>
              )}
            </SideSay>
          </SideOnly>
        ) : (
          <SideFunds balance={balance} keep={keep}>
            {noAmount
              ? '얼마인지 적으면 계산할 수 있어'
              : '맞으면 바로 계산해 줄게'}
          </SideFunds>
        )}

        <div className="consult-actions consult-bottom">
          <Button variant="secondary" onClick={() => itemRef.current?.select()}>
            고칠래
          </Button>
          <Button disabled={noAmount || !ask.item.trim()} onClick={onConfirm}>
            맞아, 계산해 줘
          </Button>
        </div>
      </SidePart>

      {picking && (
        <Sheet
          tag="날짜 고르기"
          title="며칠에 살 거야?"
          onClose={() => setPicking(null)}
          footer={(close) => (
            <Button
              fullWidth
              onClick={() => {
                onChange({ ...ask, date: picking })
                close()
              }}
            >
              {monthDay(picking)}로 정하기
            </Button>
          )}
        >
          <div className="consult-decision" data-view="buyDate">
            <Calendar
              value={picking}
              min={TODAY}
              max={LAST_DATE}
              onChange={setPicking}
            />
          </div>
        </Sheet>
      )}
    </>
  )
}
