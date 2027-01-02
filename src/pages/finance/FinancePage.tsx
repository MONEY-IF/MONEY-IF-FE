import shieldIcon from '../../assets/consult/shield.svg'
import billIcon from '../../assets/plan/bill.svg'
import goalIcon from '../../assets/plan/goal.svg'
import homeIcon from '../../assets/plan/home.svg'
import incomeIcon from '../../assets/plan/income.svg'
import livingIcon from '../../assets/plan/living.svg'
import Chevron from '../consult/Chevron'
import { formatWon } from '../consult/formatWon'
import {
  fixedExpensesOf,
  incomesOf,
  monthlyTotal,
  plannedExpensesOf,
} from './financeItems'
import type { Finance } from './financeMock'
import FinanceScreen from './FinanceScreen'
import { whenText } from './whenText'

type FinancePageProps = {
  finance: Finance
  /** 수입이나 고정지출을 눌렀을 때 */
  onOpenFixed: () => void
  onBack: () => void
}

/** 재정 프로필. 상담할 때 쓰는 값을 모아 보여준다 */
function FinancePage({ finance, onOpenFixed, onBack }: FinancePageProps) {
  const { items, dailyLivingCost, floorAmount, saving } = finance
  const incomes = incomesOf(items)
  const income = monthlyTotal(incomes)
  const fixed = monthlyTotal(fixedExpensesOf(items))
  const planned = plannedExpensesOf(items).length

  const rows: {
    /** 아이콘과 wideDetail은 PC 카드에만 보인다 */
    icon: string
    name: string
    detail?: string
    wideDetail?: string
    value: string
    onClick?: () => void
  }[] = [
    {
      icon: incomeIcon,
      name: '수입',
      detail: incomes.length === 1 ? whenText(incomes[0]) : undefined,
      value: income ? formatWon(income) : '없음',
      onClick: onOpenFixed,
    },
    {
      icon: homeIcon,
      name: '고정지출',
      wideDetail: '월세, 구독 같은 돈',
      value: fixed ? formatWon(fixed) : '없음',
      onClick: onOpenFixed,
    },
    // 아래 네 줄은 누르면 열릴 화면이 아직 없다. 생길 때마다 onClick을 넣는다
    {
      icon: billIcon,
      name: '예정지출',
      wideDetail: '곧 쓸 돈',
      value: planned ? `${planned}건` : '없음',
    },
    {
      icon: livingIcon,
      name: '하루 생활비',
      wideDetail: '매일',
      value: formatWon(dailyLivingCost),
    },
    {
      icon: shieldIcon,
      name: '마지노선',
      detail: '통장에 꼭 남길 돈',
      value: formatWon(floorAmount),
    },
    {
      icon: goalIcon,
      name: '저축 목표',
      detail: `매달 ${saving.day}일`,
      value: formatWon(saving.amount),
    },
  ]

  return (
    <FinanceScreen
      title="재정 프로필"
      subtitle="상담할 때 쓰는 값이야"
      onBack={onBack}
    >
      <ul className="finance-card finance-card--profile">
        {rows.map(({ icon, name, detail, wideDetail, value, onClick }) => (
          <li key={name}>
            <button type="button" className="finance-row" onClick={onClick}>
              <img src={icon} alt="" />
              <span>
                <strong>{name}</strong>
                {detail && <small>{detail}</small>}
                {wideDetail && <small data-wide>{wideDetail}</small>}
              </span>
              <b data-empty={value === '없음' || undefined}>{value}</b>
              <Chevron />
            </button>
          </li>
        ))}
      </ul>
      <p className="finance-note">바꾸면 다음 상담부터 반영돼</p>
    </FinanceScreen>
  )
}

export default FinancePage
