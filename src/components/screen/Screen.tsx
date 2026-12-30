import type { ReactNode } from 'react'
import './Screen.css'

export type ScreenTheme = 'yellow' | 'purple' | 'blue' | 'green' | 'pink'

type ScreenProps = {
  /** 벽지 색. 홈과 소비 상담이 같이 쓴다 */
  theme?: ScreenTheme
  title: string
  subtitle?: string
  /** 헤더 오른쪽에 놓을 모아 캐릭터 */
  mascot?: ReactNode
  children: ReactNode
}

/** 벽지 + 제목 헤더 + 둥근 본문 패널. 메뉴에 안 가리게 하려면 본문에 nav-offset을 붙인다 */
export default function Screen({
  theme = 'purple',
  title,
  subtitle,
  mascot,
  children,
}: ScreenProps) {
  return (
    <div className="screen" data-theme={theme}>
      <header className="screen__header">
        <h1 className="screen__title">{title}</h1>
        {subtitle && <p className="screen__subtitle">{subtitle}</p>}
        {mascot && <div className="screen__mascot">{mascot}</div>}
      </header>
      <div className="screen__body">{children}</div>
    </div>
  )
}
