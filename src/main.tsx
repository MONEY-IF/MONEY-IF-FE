import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { loadChat } from './pages/consult/chatStorage'

// 어느 화면으로 열든 30분 지난 상담 대화는 바로 지운다
loadChat()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
