// 개발용 미리보기 (pnpm dev 후 /examples/status-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 왼쪽에서 상태를 고르면 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 #상태)에 보인다.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import StatusScreen, {
  type StatusKind,
} from '../src/components/status-screen/StatusScreen'

const KINDS: Record<StatusKind, string> = {
  loading: '불러오는 중',
  slow: '오래 걸릴 때',
  failed: '불러오지 못했을 때',
  retrying: '다시 불러오는 중',
  offline: '인터넷이 끊겼을 때',
  server: '서버 문제',
  notFound: '없는 주소 (404)',
  maintenance: '서버 점검',
}

function Controls() {
  const [kind, setKind] = useState('loading')
  return (
    <div className="preview">
      <nav>
        <h1>보고 싶은 상태를 골라요</h1>
        {Object.entries(KINDS).map(([key, name]) => (
          <button
            key={key}
            aria-pressed={kind === key}
            onClick={() => setKind(key)}
          >
            {name}
          </button>
        ))}
      </nav>
      <iframe title="휴대폰 화면" src={`?phone#${kind}`} />
    </div>
  )
}

// #만 바뀌면 새로 열리지 않아서, 실제처럼 이어서 바뀌는 모습을 볼 수 있다
function Phone() {
  const [kind, setKind] = useState(location.hash.slice(1))
  useEffect(() => {
    const update = () => setKind(location.hash.slice(1))
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return (
    <StatusScreen
      kind={kind as StatusKind}
      onAction={() => console.log('버튼')}
    />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.search === '?phone' ? <Phone /> : <Controls />}
  </StrictMode>,
)
