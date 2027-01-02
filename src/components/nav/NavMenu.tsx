import type { CSSProperties } from 'react'
import bell from '../../assets/home/bell.svg'
import calendar from '../../assets/home/calendar.svg'
import letter from '../../assets/home/letter.svg'
import mission from '../../assets/home/mission.svg'
import consult from '../../assets/nav/consult.svg'
import decorate from '../../assets/nav/decorate.svg'
import fold from '../../assets/nav/fold.svg'
import home from '../../assets/nav/home.svg'
import logo from '../../assets/nav/logo.svg'
import logout from '../../assets/nav/logout.svg'
import me from '../../assets/nav/me.svg'
import record from '../../assets/nav/record.svg'
import HomeCounters from '../counters/HomeCounters'
import { useNavFold } from './useNavFold'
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

/** PC 왼쪽 메뉴에만 있는 화면. 휴대폰에서는 홈의 바로가기로 들어간다 */
export type NavPcPage = 'notifications' | 'letters' | 'missions'

/** PC에서 메뉴와 상단 바를 눌러 갈 수 있는 곳 (탭은 onSelect로 온다) */
export type NavLink =
  | NavPcPage
  | 'logout'
  | 'goal' // 저축일 바꾸기
  | 'storage' // 도토리 저장고
  | 'acorn-guide' // 도토리 모으는 방법

/** PC 메뉴와 상단 바에 보여줄 값. 모바일에서는 쓰지 않는다 */
export type NavInfo = {
  name: string
  loginMethod: 'kakao' | 'email'
  acorns: number
  experience: number
  newNotifications: number
  newLetters: number
  /** 0이면 미션 메뉴를 숨긴다 */
  missions: number
  /** 저축 목표가 없으면 null. 저축일 카드를 숨긴다 */
  savingDay: {
    /** 다음 저축일. 예: '2026-11-15' */
    date: string
    status: 'COUNTDOWN' | 'TODAY' | 'COMPLETED' | 'HIDDEN'
    daysLeft: number
  } | null
}

const LOGIN_METHOD = { kakao: '카카오로 로그인', email: '이메일로 로그인' }

// 모아 그림은 저장소에 없다 (src/assets/moa-still/.gitignore). 없으면 바탕색만 보인다
const [face] = Object.values(
  import.meta.glob<string>('../../assets/moa-still/profile.png', {
    eager: true,
    import: 'default',
  }),
)

/** 저축일 카드의 남은 날. long은 펼친 메뉴, short는 접은 메뉴 */
function daysLeftText({ status, daysLeft }: NonNullable<NavInfo['savingDay']>) {
  switch (status) {
    case 'COUNTDOWN':
      return { long: `${daysLeft}일 남았어!`, short: `D-${daysLeft}` }
    case 'TODAY':
      return { long: '오늘', short: '오늘' }
    case 'COMPLETED':
      return { long: '완료', short: '완료' }
    case 'HIDDEN': // 쉬는 기간
      return { long: '', short: '' }
  }
}

type ItemProps = {
  label: string
  icon: string
  /** PC에서 아이콘 너비(px). 그림마다 둘레 여백이 달라서 따로 정한다 */
  size: number
  current?: boolean
  /** 새 소식 수. 0이면 안 보인다 */
  count?: number
  pcOnly?: boolean
  onClick?: () => void
}

function Item({
  label,
  icon,
  size,
  current = false,
  count = 0,
  pcOnly = false,
  onClick,
}: ItemProps) {
  return (
    <li className={pcOnly ? 'nav__item nav__item--pc' : 'nav__item'}>
      <button
        type="button"
        className="nav__tab"
        style={{ '--nav-icon': `${size}px` } as CSSProperties}
        aria-current={current ? 'page' : undefined}
        onClick={onClick}
      >
        <span className="nav__icon">
          <img src={icon} alt="" />
        </span>
        <span className="nav__label">{label}</span>
        {count > 0 && (
          <span className="nav__count">
            {count}
            <span className="nav__sr">개 있음</span>
          </span>
        )}
      </button>
    </li>
  )
}

/** PC에서 탭 아이콘의 너비(px) */
const TAB_SIZE: Record<NavTab, number> = {
  home: 32,
  consult: 32,
  decorate: 27,
  me: 30,
}

interface NavMenuProps {
  /** 지금 있는 탭. 알림, 편지, 미션 화면은 PC 메뉴에서만 표시된다 */
  current: NavTab | NavPcPage
  /** 탭을 눌렀을 때. 페이지 이동 도구가 정해지면 여기서 이동한다 */
  onSelect: (tab: NavTab) => void
  /** [저축 기록] 버튼을 눌렀을 때 */
  onRecord: () => void
  /** 온보딩과 첫 판정 진행 중처럼 메뉴를 숨길 때 */
  hidden?: boolean
  /** PC에서만 보이는 이름, 도토리, 새 소식 수, 저축일. 없으면 그 자리를 비운다 */
  info?: NavInfo
  /** PC에서 알림, 편지, 미션, 로그아웃, 저축일 바꾸기, 도토리를 눌렀을 때 */
  onOpen?: (to: NavLink) => void
}

/**
 * 메뉴. 모바일은 화면 아래 하단 탭, 1024px부터는 상단 바와 왼쪽 메뉴로 바뀐다.
 * 메뉴에 가려지지 않도록 화면 내용을 감싸는 칸에 `nav-offset` 클래스를 붙인다.
 */
function NavMenu({
  current,
  onSelect,
  onRecord,
  hidden,
  info,
  onOpen,
}: NavMenuProps) {
  const { folded, toggle } = useNavFold()
  if (hidden) return null

  const tab = (id: NavTab) => {
    const { label, icon } = NAV_TABS.find((t) => t.id === id)!
    return (
      <Item
        label={label}
        icon={icon}
        size={TAB_SIZE[id]}
        current={current === id}
        onClick={() => onSelect(id)}
      />
    )
  }
  const pcPage = (
    id: NavPcPage,
    label: string,
    icon: string,
    size: number,
    count?: number,
  ) => (
    <Item
      pcOnly
      label={label}
      icon={icon}
      size={size}
      count={count}
      current={current === id}
      onClick={() => onOpen?.(id)}
    />
  )

  const day = info?.savingDay
  const left = day && daysLeftText(day)
  const [, month, date] = day ? day.date.split('-').map(Number) : []

  return (
    <>
      <div className="nav-top">
        <img className="nav-top__logo" src={logo} alt="money:if" />
        {info && (
          <HomeCounters
            acorns={info.acorns}
            experience={info.experience}
            onOpenStorage={() => onOpen?.('storage')}
            onOpenAcornGuide={() => onOpen?.('acorn-guide')}
          />
        )}
      </div>

      <nav
        className="nav"
        aria-label="주 메뉴"
        data-folded={folded || undefined}
      >
        <div className="nav__profile">
          <span className="nav__face">{face && <img src={face} alt="" />}</span>
          {info && !folded && (
            <p>
              <strong>{info.name}</strong>
              {LOGIN_METHOD[info.loginMethod]}
            </p>
          )}
        </div>
        <button
          type="button"
          className="nav__fold"
          aria-label={folded ? '메뉴 펼치기' : '메뉴 접기'}
          aria-expanded={!folded}
          onClick={toggle}
        >
          <img src={fold} alt="" />
        </button>

        <ul className="nav__tabs">
          <li className="nav__group" aria-hidden="true">
            메뉴
          </li>
          {tab('home')}
          {tab('consult')}
          {tab('decorate')}
          {pcPage('notifications', '알림', bell, 31, info?.newNotifications)}
          {pcPage('letters', '편지', letter, 32, info?.newLetters)}
          {!!info?.missions &&
            pcPage('missions', '미션', mission, 28, info.missions)}
          <li className="nav__group" aria-hidden="true">
            계정
          </li>
          {tab('me')}
          <Item
            pcOnly
            label="로그아웃"
            icon={logout}
            size={35}
            onClick={() => onOpen?.('logout')}
          />
        </ul>

        {day && left && (
          <div className="nav__day">
            {folded ? (
              <button
                type="button"
                aria-label={`저축일 바꾸기, ${month}월 ${date}일 ${left.long}`}
                onClick={() => onOpen?.('goal')}
              >
                <img src={calendar} alt="" />
                {left.short}
              </button>
            ) : (
              <>
                <img src={calendar} alt="" />
                <p>
                  <b>다음 저축일</b>
                  <strong>
                    {month}월 {date}일
                  </strong>
                  {left.long}
                </p>
                <button type="button" onClick={() => onOpen?.('goal')}>
                  저축일 바꾸기
                </button>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          className="nav__record"
          data-home={current === 'home' || undefined}
          aria-label="저축 기록하기"
          onClick={onRecord}
        >
          <img src={record} alt="" />
          <span className="nav__record-full">저축 기록하기</span>
        </button>
      </nav>
    </>
  )
}

export default NavMenu
