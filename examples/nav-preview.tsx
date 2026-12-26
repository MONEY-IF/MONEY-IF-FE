// 개발용 메뉴 미리보기 (pnpm dev 후 /examples/nav-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import NavMenu, { NAV_TABS, type NavTab } from '../src/components/nav/NavMenu'

function NavPreview() {
  const [current, setCurrent] = useState<NavTab>('home')
  const [hidden, setHidden] = useState(false)
  const [withSide, setWithSide] = useState(true)
  const [log, setLog] = useState('')

  const label = NAV_TABS.find((tab) => tab.id === current)?.label

  return (
    <>
      <main className={hidden ? undefined : 'nav-offset'}>
        <div style={{ padding: 16 }}>
          <h1 style={{ margin: '0 0 8px' }}>{label}</h1>
          <p>
            {log || '탭이나 [저축 기록]을 눌러보세요.'} 화면 폭 1024px부터 왼쪽
            메뉴로 바뀝니다.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button onClick={() => setHidden((v) => !v)}>
              메뉴 {hidden ? '보이기' : '숨기기'}
            </button>
            <button onClick={() => setWithSide((v) => !v)}>
              PC 카드 자리 {withSide ? '빼기' : '넣기'}
            </button>
          </div>
          {/* 메뉴에 가려지지 않는지 보려는 긴 내용 */}
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i}>내용 {i + 1}</p>
          ))}
          <p>맨 아래 내용 (메뉴에 가려지지 않아야 함)</p>
        </div>
      </main>
      <NavMenu
        current={current}
        hidden={hidden}
        onSelect={(tab) => {
          setCurrent(tab)
          setLog(`'${tab}' 탭 눌림.`)
        }}
        onRecord={() => setLog('[저축 기록] 눌림.')}
        side={
          withSide ? (
            <div
              style={{
                padding: 12,
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: 12,
                fontSize: 13,
              }}
            >
              Lv.2 꼬마 모아 72% (카드 자리 예시)
            </div>
          ) : undefined
        }
      />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NavPreview />
  </StrictMode>,
)
