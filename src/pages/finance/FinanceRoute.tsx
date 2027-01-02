import { useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { transition } from '../consult/transition'
import { FINANCE } from './financeMock'
import FinancePage from './FinancePage'
import FixedPage from './FixedPage'

/** 재정 프로필(`/finance`)과 고정 수입과 지출(`/finance/fixed`). 두 화면이 같은 값을 본다 */
function FinanceRoute() {
  const navigate = useNavigate()
  /** 주소로 바로 들어와서 돌아갈 앞 화면이 없는지 */
  const direct = useLocation().key === 'default'
  const [finance, setFinance] = useState(FINANCE)

  /** 기록이 쌓이지 않게 앞 화면으로 돌아간다 */
  const leaveFixed = () => {
    if (direct) return navigate('/finance', { replace: true })
    // 빠르게 두 번 눌러도 한 번만 돌아간다
    if (!location.pathname.startsWith('/finance/fixed')) return
    return new Promise<void>((done) => {
      addEventListener('popstate', () => done(), { once: true })
      navigate(-1)
    })
  }

  return (
    <Routes>
      <Route
        index
        element={
          <FinancePage
            finance={finance}
            onOpenFixed={() =>
              transition('open', () => navigate('/finance/fixed'))
            }
            // 내 정보 화면이 생기면 그리로 보낸다
            onBack={() =>
              transition('back', () => navigate('/', { replace: true }))
            }
          />
        }
      />
      <Route
        path="fixed"
        element={
          <FixedPage
            items={finance.items}
            onChange={(items) => setFinance({ ...finance, items })}
            onBack={() => transition('back', leaveFixed)}
          />
        }
      />
    </Routes>
  )
}

export default FinanceRoute
