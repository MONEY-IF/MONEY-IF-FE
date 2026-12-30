import type { ReactNode } from 'react'
import BackButton from './BackButton'
import './Screen.css'

export type ScreenTheme = 'yellow' | 'purple' | 'blue' | 'green' | 'pink'

type ScreenProps = {
  /** 벽지 색. 홈과 소비 상담이 같이 쓴다 */
  theme?: ScreenTheme
  title: string
  subtitle?: string
  /** 헤더 오른쪽에 놓을 모아 캐릭터 */
  mascot?: ReactNode
  /** 있으면 제목 왼쪽에 뒤로 버튼을 둔다 */
  onBack?: () => void
  children: ReactNode
}

/** 벽지 + 제목 헤더 + 둥근 본문 패널. 제목은 고정되고 본문만 스크롤된다. 메뉴에 안 가리게 하려면 본문에 nav-offset을 붙인다 */
export default function Screen({
  theme = 'purple',
  title,
  subtitle,
  mascot,
  onBack,
  children,
}: ScreenProps) {
  return (
    <div className="screen" data-theme={theme}>
      <header className="screen__header" data-back={!!onBack || undefined}>
        {onBack && <BackButton onClick={onBack} />}
        <h1 className="screen__title">{title}</h1>
        {subtitle && <p className="screen__subtitle">{subtitle}</p>}
        {mascot && <div className="screen__mascot">{mascot}</div>}
      </header>
      <div className="screen__body">{children}</div>
    </div>
  )
}
