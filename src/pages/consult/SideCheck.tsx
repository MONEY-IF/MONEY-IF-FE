import acorn from '../../assets/home/acorn.svg'
import calendar from '../../assets/consult/calendar.svg'
import shield from '../../assets/consult/shield.svg'
import wallet from '../../assets/consult/wallet.svg'
import type { Plan } from './consultMock'
import { Alert, Check } from './CheckIcons'
import { moaImage } from './moaImages'
import { planIconImage } from './plan/planIcons'
import Won from './Won'

type SideCheckProps = {
  balance: number
  keep: number
  plans: Plan[]
  /** 계산을 끝내지 못했는지 */
  failed?: boolean
}

/** PC 옆 칸의 계산하는 중과 계산 멈춤. 계산에 쓰는 것을 하나씩 보여준다 */
export default function SideCheck({
  balance,
  keep,
  plans,
  failed = false,
}: SideCheckProps) {
  const face = moaImage(failed ? 'face-savings' : 'profile')
  const income = plans.reduce((sum, { amount }) => sum + Math.max(0, amount), 0)
  const rows = [
    { icon: wallet, name: '통장 잔액', value: <Won won={balance} /> },
    {
      icon: planIconImage('income'),
      name: '들어올 돈',
      value: <Won won={income} />,
    },
    {
      icon: calendar,
      name: '나갈 일정',
      value: `${plans.filter(({ amount }) => amount < 0).length}개`,
    },
    { icon: shield, name: '꼭 남길 돈', value: <Won won={keep} /> },
  ]

  return (
    <>
      <div className="consult-check" data-failed={failed || undefined}>
        <span>{face && <img src={face} alt="" />}</span>
        <strong>
          {failed
            ? '남는 돈을 아직 계산하지 못했어'
            : '남는 돈을 계산하고 있어'}
        </strong>
        {!failed && (
          <p className="consult-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </p>
        )}
      </div>
      <ul className="consult-check__list" data-failed={failed || undefined}>
        {rows.map(({ icon, name, value }) => (
          <li key={name}>
            <img src={icon} alt="" />
            <b>{name}</b>
            <span>{value}</span>
            <Check />
          </li>
        ))}
        <li>
          <img src={acorn} alt="" />
          <b>남는 돈</b>
          <span>{failed ? '아직 계산하지 못했어' : '계산하는 중'}</span>
          {failed ? <Alert /> : <i className="consult-loading__spinner" />}
        </li>
      </ul>
    </>
  )
}
