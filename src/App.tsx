import { BrowserRouter, Route, Routes } from 'react-router'
import Toaster from './components/toast/Toaster'
import ConsultPage from './pages/consult/ConsultPage'
import HomeRoute from './pages/home/HomeRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/consult" element={<ConsultPage />} />
        {/* 가입한 다음 처음 해보는 판정. key가 달라야 새 화면으로 열린다 */}
        <Route
          path="/consult/first"
          element={<ConsultPage key="first" first />}
        />
      </Routes>
      {/* 메뉴가 없는 화면을 넣으면 그 화면에서는 navHidden을 켠다 */}
      <Toaster />
    </BrowserRouter>
  )
}

export default App
