import { BrowserRouter, Route, Routes } from 'react-router'
import Toaster from './components/toast/Toaster'
import LoginPage from './pages/auth/LoginPage'
import WelcomePage from './pages/auth/WelcomePage'
import ConsultPage from './pages/consult/ConsultPage'
import HomeRoute from './pages/home/HomeRoute'

function App() {
  return (
    // 주소를 바꾸면 화면도 바로 바뀌어야 transition()이 앞뒤 모습을 이을 수 있다
    <BrowserRouter useTransitions={false}>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/consult" element={<ConsultPage />} />
      </Routes>
      {/* 메뉴가 없는 화면을 넣으면 그 화면에서는 navHidden을 켠다 */}
      <Toaster />
    </BrowserRouter>
  )
}

export default App
