import type { ReactNode } from 'react'
import alertBadge from '../../assets/home/alert-badge.svg'
import bell from '../../assets/home/bell.svg'
import calendar from '../../assets/home/calendar.svg'
import letter from '../../assets/home/letter.svg'
import mission from '../../assets/home/mission.svg'
import type { HomeNews, SavingDay } from './homeMock'
import './HomeShortcuts.css'

/** 달력에 쓸 글자(text)와 화면을 읽어주는 기능에 들려줄 말(label) */
function dDay({ status, daysLeft }: SavingDay) {
  switch (status) {
    case 'COUNTDOWN':
      return { text: `D-${daysLeft}`, label: `저축일, ${daysLeft}일 남음` }
    case 'TODAY':
      return { text: '오늘', label: '저축일, 오늘' }
    case 'COMPLETED':
      return { text: '완료', label: '저축일, 이번 달 저축 완료' }
    case 'HIDDEN':
      return { text: '', label: '저축일' }
  }
}

type ShortcutProps = {
  icon: string
  name: string
  /** 화면을 읽어주는 기능에 들려줄 말. 없으면 이름을 읽는다 */
  label?: string
  /** 새 소식이 있으면 빨간 느낌표를 붙인다 */
  alert?: boolean
  /** 그림만 조금 아래에 놓는다 */
  lowIcon?: boolean
  onClick?: () => void
  children?: ReactNode
}

/** 바로가기 한 칸. 미션 안내에서도 같은 모양을 쓴다 */
export function Shortcut({
  icon,
  name,
  label = name,
  alert = false,
  lowIcon = false,
  onClick,
  children,
}: ShortcutProps) {
  return (
    <button
      type="button"
      className="home-shortcut"
      aria-label={alert ? `${label}, 새 소식 있음` : label}
      onClick={onClick}
    >
      <img
        className={lowIcon ? 'home-shortcut__icon--low' : undefined}
        src={icon}
        alt=""
      />
      {children}
      <span className="home-shortcut__name">{name}</span>
      {alert && (
        <img className="home-shortcut__alert" src={alertBadge} alt="" />
      )}
    </button>
  )
}

type HomeShortcutsProps = HomeNews & {
  onOpenNotifications?: () => void
  onOpenSavingDay?: () => void
  onOpenLetters?: () => void
  onOpenMissions?: () => void
}

/** 홈 오른쪽의 바로가기. 저축일은 저축 목표가 있을 때만, 미션은 할 미션이 있을 때만 보인다 */
function HomeShortcuts({
  hasNewNotification,
  savingDay,
  hasNewLetter,
  hasMission,
  onOpenNotifications,
  onOpenSavingDay,
  onOpenLetters,
  onOpenMissions,
}: HomeShortcutsProps) {
  const day = savingDay && dDay(savingDay)

  return (
    <div className="home-shortcuts">
      <Shortcut
        icon={bell}
        name="알림"
        alert={hasNewNotification}
        onClick={onOpenNotifications}
      />
      {day && (
        <Shortcut
          icon={calendar}
          name="저축일"
          label={day.label}
          onClick={onOpenSavingDay}
        >
          <span className="home-shortcut__d-day">{day.text}</span>
        </Shortcut>
      )}
      <Shortcut
        icon={letter}
        name="편지"
        alert={hasNewLetter}
        lowIcon
        onClick={onOpenLetters}
      />
      {hasMission && (
        <Shortcut icon={mission} name="미션" alert onClick={onOpenMissions} />
      )}
    </div>
  )
}

export default HomeShortcuts
