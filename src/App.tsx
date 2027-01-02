import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import Toaster from './components/toast/Toaster'
import ExpiredDialog from './pages/auth/ExpiredDialog'
import LoginPage from './pages/auth/LoginPage'
import WelcomePage from './pages/auth/WelcomePage'
import SignupPreviewFlow from './pages/auth/SignupPreviewFlow'
import ConsultPage from './pages/consult/ConsultPage'
import FinanceRoute from './pages/finance/FinanceRoute'
import HomeRoute from './pages/home/HomeRoute'
import NotFoundPage from './pages/not-found/NotFoundPage'

/** 하단 메뉴가 없는 화면 */
const NO_NAV = ['/welcome', '/login']

function Toasts() {
  return <Toaster navHidden={NO_NAV.includes(useLocation().pathname)} />
}

function App() {
  return (
    // 주소를 바꾸면 화면도 바로 바뀌어야 transition()이 앞뒤 모습을 이을 수 있다
    <BrowserRouter useTransitions={false}>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup-preview" element={<SignupPreviewFlow />} />
        <Route path="/consult" element={<ConsultPage />} />
        {/* 가입한 다음 처음 해보는 판정. key가 달라야 새 화면으로 열린다 */}
        <Route
          path="/consult/first"
          element={<ConsultPage key="first" first />}
        />
        <Route path="/finance/*" element={<FinanceRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toasts />
      <ExpiredDialog />
    </BrowserRouter>
  )
}

export default App
