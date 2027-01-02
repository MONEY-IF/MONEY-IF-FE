import type { ReactNode } from 'react'
import wallet from '../../assets/consult/wallet.svg'
import { ITEM_ICONS } from './itemIcons'
import type { UsedValue, Verdict } from './judgeMock'
import { planIconImage } from './plan/planIcons'
import { SideSay } from './SidePart'
import { conclude, incomeNotice, total } from './verdictText'
import Won from './Won'

const ICONS: Record<string, string> = { ...ITEM_ICONS, '통장 잔액': wallet }

function Values({ title, values }: { title: string; values: UsedValue[] }) {
  return (
    <section className="consult-used">
      <h4>
        {title}
        <strong>{total(values)}</strong>
      </h4>
      <ul className="consult-dash">
        {values.map(({ label, amount, icon }) => {
          const src = icon ? planIconImage(icon) : ICONS[label]
          return (
            <li key={label}>
              {src ? <img src={src} alt="" /> : <i />}
              <span>{label}</span>
              <b>{amount === null ? '멈췄을 때 0원' : <Won won={amount} />}</b>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** PC 옆 칸의 계산 내역. 휴대폰은 ValuesView */
export default function SideValues({
  verdict,
  face,
}: {
  verdict: Verdict
  face: ReactNode
}) {
  const [title, detail] = conclude(verdict)
  const notice = incomeNotice(verdict)

  return (
    <>
      <Values title="내 돈은" values={verdict.moneyIn} />
      <Values title="나갈 돈은" values={verdict.moneyOut} />
      <div className="consult-used__end">
        {face}
        <p>
          <strong>{title}</strong>
          {detail}
        </p>
      </div>
      {notice && <SideSay>{notice}</SideSay>}
    </>
  )
}
