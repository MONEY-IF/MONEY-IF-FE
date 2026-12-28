import type { ReactNode } from 'react'
import './NavMenu.css'

export type NavTab = 'home' | 'consult' | 'decorate' | 'me'

/**
 * 탭 순서와 이름. 바뀌면 여기만 고친다.
 * 기준: 노션 기능 목록 COM-01, 화면설계서 PC 2-0 ("순서와 이름은 휴대폰과 같음")
 * short는 모바일에서 고르지 않은 탭에 보이는 짧은 글자다. 아이콘이 나오면 아이콘으로 바꾼다.
 */
export const NAV_TABS: readonly { id: NavTab; label: string; short: string }[] =
  [
    { id: 'home', label: '모아의 집', short: '집' },
    { id: 'consult', label: '소비 상담', short: '상담' },
    { id: 'decorate', label: '꾸미기', short: '꾸밈' },
    { id: 'me', label: '내 정보', short: '나' },
  ]

interface NavMenuProps {
  /** 지금 있는 탭 */
  current: NavTab
  /** 탭을 눌렀을 때. 페이지 이동 도구가 정해지면 여기서 이동한다 */
  onSelect: (tab: NavTab) => void
  /** [저축 기록] 버튼을 눌렀을 때 */
  onRecord: () => void
  /** 온보딩과 첫 판정 진행 중처럼 메뉴를 숨길 때 */
  hidden?: boolean
  /** PC 왼쪽 메뉴에서 탭과 [저축 기록하기] 사이에 넣을 내용 (예: 레벨 카드). 모바일에서는 보이지 않는다 */
  side?: ReactNode
}

/**
 * 메뉴. 모바일은 화면 아래 하단 탭, 1024px부터는 왼쪽 메뉴로 바뀐다.
 * 메뉴에 가려지지 않도록 화면 내용을 감싸는 칸에 `nav-offset` 클래스를 붙인다.
 */
function NavMenu({ current, onSelect, onRecord, hidden, side }: NavMenuProps) {
  if (hidden) return null

  return (
    <nav className="nav" aria-label="주 메뉴">
      <p className="nav__logo">MONEY:IF</p>
      <ul className="nav__tabs">
        {NAV_TABS.map((tab) => (
          <li key={tab.id}>
            <button
              type="button"
              className="nav__tab"
              aria-current={tab.id === current ? 'page' : undefined}
              onClick={() => onSelect(tab.id)}
            >
              <span className="nav__label">{tab.label}</span>
              <span className="nav__short" aria-hidden="true">
                {tab.short}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {side && <div className="nav__side">{side}</div>}
      <button type="button" className="nav__record" onClick={onRecord}>
        <span className="nav__record-short">
          저축
          <br />
          기록
        </span>
        <span className="nav__record-full">저축 기록하기</span>
      </button>
    </nav>
  )
}

export default NavMenu
