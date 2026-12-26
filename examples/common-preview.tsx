import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '../src/components/common/Button'
import { Card } from '../src/components/common/Card'
import './common-preview.css'

function Preview() {
  const [count, setCount] = useState(0)
  const [selected, setSelected] = useState(false)
  const [loading, setLoading] = useState(false)

  return (
    <main className="preview">
      <h1>공통 컴포넌트 미리보기</h1>
      <p>
        모아 HTML을 참고한 임시 버튼 스타일입니다. 최종 디자인은 추후
        반영합니다.
      </p>
      <Card className="preview-card">
        <h2>저축 기록 카드 예시</h2>
        <p>버튼 클릭 횟수: {count}</p>
        <Button fullWidth onClick={() => setCount((value) => value + 1)}>
          저축 기록하기
        </Button>
      </Card>
      <Card className="preview-card">
        <h2>버튼 상태</h2>
        <div className="preview-actions">
          <Button
            variant="secondary"
            aria-pressed={selected}
            onClick={() => setSelected(!selected)}
          >
            {selected ? '선택됨' : '선택하기'}
          </Button>
          <Button disabled>비활성화</Button>
          <Button loading={loading}>저장하기</Button>
          <Button
            variant="secondary"
            onClick={() => setLoading((value) => !value)}
          >
            {loading ? '로딩 종료' : '로딩 상태 보기'}
          </Button>
        </div>
      </Card>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
