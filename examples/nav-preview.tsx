// 개발용 메뉴 미리보기 (pnpm dev 후 /examples/nav-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import NavMenu, {
  NAV_TABS,
  type NavInfo,
  type NavPcPage,
  type NavTab,
} from '../src/components/nav/NavMenu'
import '../src/index.css'

const INFO: NavInfo = {
  name: '도토리',
  loginMethod: 'kakao',
  acorns: 120,
  experience: 244,
  newNotifications: 2,
  newLetters: 1,
  missions: 1,
  savingDay: { date: '2026-11-15', status: 'COUNTDOWN', daysLeft: 3 },
}
const PC_PAGES: Record<NavPcPage, string> = {
  notifications: '알림',
  letters: '편지',
  missions: '미션',
}

function NavPreview() {
  const [current, setCurrent] = useState<NavTab | NavPcPage>('home')
  const [hidden, setHidden] = useState(false)
  const [withInfo, setWithInfo] = useState(true)
  const [mission, setMission] = useState(false)
  const [goal, setGoal] = useState(true)
  const [log, setLog] = useState('')

  const label =
    NAV_TABS.find((tab) => tab.id === current)?.label ??
    PC_PAGES[current as NavPcPage]

  return (
    <>
      <main className={hidden ? undefined : 'nav-offset'}>
        <div style={{ padding: 16 }}>
          <h1 style={{ margin: '0 0 8px' }}>{label}</h1>
          <p>
            {log || '탭이나 [저축 기록]을 눌러보세요.'} 화면 폭 1024px부터 상단
            바와 왼쪽 메뉴로 바뀝니다.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button onClick={() => setHidden((v) => !v)}>
              메뉴 {hidden ? '보이기' : '숨기기'}
            </button>
            <button onClick={() => setMission((v) => !v)}>
              PC 미션 {mission ? '빼기' : '넣기'}
            </button>
            <button onClick={() => setGoal((v) => !v)}>
              PC 저축일 {goal ? '빼기' : '넣기'}
            </button>
            <button onClick={() => setWithInfo((v) => !v)}>
              PC 정보 {withInfo ? '빼기' : '넣기'}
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
        info={
          withInfo
            ? {
                ...INFO,
                missions: mission ? 1 : 0,
                savingDay: goal ? INFO.savingDay : null,
              }
            : undefined
        }
        onOpen={(to) => {
          if (to in PC_PAGES) setCurrent(to as NavPcPage)
          setLog(`'${to}' 눌림.`)
        }}
      />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NavPreview />
  </StrictMode>,
)
