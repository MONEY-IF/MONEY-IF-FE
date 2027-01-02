import type { ReactNode } from 'react'
import consult from '../../assets/nav/consult.svg'
import decorate from '../../assets/nav/decorate.svg'
import home from '../../assets/nav/home.svg'
import me from '../../assets/nav/me.svg'
import record from '../../assets/nav/record.svg'
import './NavMenu.css'

export type NavTab = 'home' | 'consult' | 'decorate' | 'me'

/**
 * 탭 순서와 이름. 바뀌면 여기만 고친다.
 * 기준: 노션 기능 목록 COM-01, 화면설계서 PC 2-0 ("순서와 이름은 휴대폰과 같음")
 * 모바일에서 고르지 않은 탭은 icon만 보인다.
 */
export const NAV_TABS: readonly { id: NavTab; label: string; icon: string }[] =
  [
    { id: 'home', label: '모아의 집', icon: home },
    { id: 'consult', label: '소비 상담', icon: consult },
    { id: 'decorate', label: '꾸미기', icon: decorate },
    { id: 'me', label: '내 정보', icon: me },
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
              <img className="nav__icon" src={tab.icon} alt="" />
              <span className="nav__label">{tab.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {side && <div className="nav__side">{side}</div>}
      <button
        type="button"
        className="nav__record"
        aria-label="저축 기록하기"
        onClick={onRecord}
      >
        <img src={record} alt="" />
        <span className="nav__record-full">저축 기록하기</span>
      </button>
    </nav>
  )
}

export default NavMenu
