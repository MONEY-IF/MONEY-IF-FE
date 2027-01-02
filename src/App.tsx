import { BrowserRouter, Route, Routes } from 'react-router'
import Toaster from './components/toast/Toaster'
import LoginPage from './pages/auth/LoginPage'
import WelcomePage from './pages/auth/WelcomePage'
import SignupPreviewFlow from './pages/auth/SignupPreviewFlow'
import ConsultPage from './pages/consult/ConsultPage'
import FinanceRoute from './pages/finance/FinanceRoute'
import HomeRoute from './pages/home/HomeRoute'
import NotFoundPage from './pages/not-found/NotFoundPage'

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
      {/* 메뉴가 없는 화면을 넣으면 그 화면에서는 navHidden을 켠다 */}
      <Toaster />
    </BrowserRouter>
  )
}

export default App
