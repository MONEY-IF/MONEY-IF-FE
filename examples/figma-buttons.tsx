import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '../src/components/common/Button'
import './figma-buttons.css'

function Preview() {
  const [message, setMessage] = useState('버튼을 눌러 동작을 확인해 보세요.')
  return (
    <main className="figma-preview">
      <h1>공통 버튼</h1>
      <p className="description">와이어프레임의 공통 부품을 참고한 임시 시안</p>
      <div className="button-list">
        <div>
          <span>주요 버튼</span>
          <Button
            aria-label="주요 버튼"
            fullWidth
            onClick={() => setMessage('주요 버튼 클릭')}
          >
            버튼
          </Button>
        </div>
        <div>
          <span>보조 버튼</span>
          <Button
            variant="secondary"
            aria-label="보조 버튼"
            fullWidth
            onClick={() => setMessage('보조 버튼 클릭')}
          >
            버튼
          </Button>
        </div>
        <div>
          <span>비활성 버튼</span>
          <Button aria-label="비활성 버튼" disabled fullWidth>
            버튼
          </Button>
        </div>
        <div>
          <span>경고 버튼</span>
          <Button
            variant="danger"
            aria-label="경고 버튼"
            fullWidth
            onClick={() => setMessage('경고 버튼 클릭')}
          >
            버튼
          </Button>
        </div>
      </div>
      <p className="result" aria-live="polite">
        {message}
      </p>
      <p className="note">
        색상과 모양은 현재 와이어프레임 기준이며 최종 디자인에서 바뀔 수
        있습니다.
      </p>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
