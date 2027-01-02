import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router'
import { transition } from '../consult/transition'
import { FINANCE } from './financeMock'
import FinancePage from './FinancePage'
import FixedPage from './FixedPage'

/** 재정 프로필(`/finance`)과 고정 수입과 지출(`/finance/fixed`). 두 화면이 같은 값을 본다 */
function FinanceRoute() {
  const navigate = useNavigate()
  const [finance, setFinance] = useState(FINANCE)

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
            onBack={() =>
              transition('back', () => navigate('/finance', { replace: true }))
            }
          />
        }
      />
    </Routes>
  )
}

export default FinanceRoute
