import { BrowserRouter, Route, Routes } from 'react-router'
import ConsultPage from './pages/consult/ConsultPage'
import HomeRoute from './pages/home/HomeRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/consult" element={<ConsultPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
