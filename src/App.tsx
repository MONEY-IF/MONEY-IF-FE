import { BrowserRouter, Route, Routes } from 'react-router'
import ConsultPage from './pages/consult/ConsultPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<h1>MONEY IF</h1>} />
        <Route path="/consult" element={<ConsultPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
