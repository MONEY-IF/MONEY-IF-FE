import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import LogoutControl from '../src/components/logout/LogoutControl'
import '../src/index.css'

function Preview() {
  const [fail, setFail] = useState(false)
  const [result, setResult] = useState('')

  return (
    <main style={{ padding: 24 }}>
      <h1>내 정보</h1>
      <p>로그아웃 확인 흐름의 테스트 화면입니다.</p>
      <label>
        <input
          type="checkbox"
          checked={fail}
          onChange={(event) => setFail(event.target.checked)}
        />
        실패 상황
      </label>
      <p>
        <LogoutControl
          onLogout={async () => {
            if (fail) throw new Error('mock failure')
            setResult('테스트 완료: 첫 소개 화면으로 이동')
          }}
        />
      </p>
      <p aria-live="polite">{result}</p>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
