import type { ReactNode } from 'react'
import alertBadge from '../../assets/home/alert-badge.svg'
import bell from '../../assets/home/bell.svg'
import calendar from '../../assets/home/calendar.svg'
import letter from '../../assets/home/letter.svg'
import mission from '../../assets/home/mission.svg'
import type { HomeNews } from './homeMock'
import './HomeShortcuts.css'

/** 저축일까지 남은 날. 3 → D-3, 0 → 오늘, -1 → D+1 */
function dDay(days: number) {
  if (days === 0) return { text: '오늘', label: '저축일, 오늘' }
  if (days > 0) return { text: `D-${days}`, label: `저축일, ${days}일 남음` }
  return { text: `D+${-days}`, label: `저축일, ${-days}일 지남` }
}

type ShortcutProps = {
  icon: string
  name: string
  /** 화면을 읽어주는 기능에 들려줄 말. 없으면 이름을 읽는다 */
  label?: string
  /** 새 소식이 있으면 빨간 느낌표를 붙인다 */
  alert?: boolean
  onClick?: () => void
  children?: ReactNode
}

function Shortcut({
  icon,
  name,
  label = name,
  alert = false,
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
      <img src={icon} alt="" />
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
  daysUntilSaving,
  hasNewLetter,
  hasMission,
  onOpenNotifications,
  onOpenSavingDay,
  onOpenLetters,
  onOpenMissions,
}: HomeShortcutsProps) {
  const savingDay = daysUntilSaving === null ? null : dDay(daysUntilSaving)

  return (
    <div className="home-shortcuts">
      <Shortcut
        icon={bell}
        name="알림"
        alert={hasNewNotification}
        onClick={onOpenNotifications}
      />
      {savingDay && (
        <Shortcut
          icon={calendar}
          name="저축일"
          label={savingDay.label}
          onClick={onOpenSavingDay}
        >
          <span className="home-shortcut__d-day">{savingDay.text}</span>
        </Shortcut>
      )}
      <Shortcut
        icon={letter}
        name="편지"
        alert={hasNewLetter}
        onClick={onOpenLetters}
      />
      {hasMission && (
        <Shortcut icon={mission} name="미션" alert onClick={onOpenMissions} />
      )}
    </div>
  )
}

export default HomeShortcuts
