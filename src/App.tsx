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
      </Routes>
      {/* 메뉴가 없는 화면을 넣으면 그 화면에서는 navHidden을 켠다 */}
      <Toaster />
    </BrowserRouter>
  )
}

export default App
