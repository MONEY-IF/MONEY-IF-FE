import type { ReactNode } from 'react'
import Screen from '../../components/screen/Screen'
import { useWide } from '../../hooks/useWide'
import AuthRoom from './AuthRoom'
import './AuthScreen.css'
import './authMotion.css'

// 모아 그림은 저장소에 없다 (src/assets/moa-still/.gitignore). 없으면 자리를 비운다
const [moa] = Object.values(
  import.meta.glob<string>('../../assets/moa-still/header-baby.png', {
    eager: true,
    import: 'default',
  }),
)

type AuthScreenProps = {
  title: string
  /** 제목 아래의 한마디. PC에서는 모아가 말한다. 줄을 바꾸려면 \n을 넣는다 */
  line: string
  /** PC에서 모아가 다르게 말할 때 */
  talk?: string
  onBack: () => void
  children: ReactNode
}

/** 로그인처럼 칸을 채우는 화면의 틀. PC에서는 본문이 방에 걸린 게시판이 된다 */
function AuthScreen({
  title,
  line,
  talk = line,
  onBack,
  children,
}: AuthScreenProps) {
  const wide = useWide()

  return (
    <main className="auth">
      {wide && <AuthRoom moa="right" stage="baby" line={talk} />}
      <Screen
        theme="yellow"
        title={title}
        subtitle={line}
        onBack={onBack}
        mascot={moa && <img className="auth__moa" src={moa} alt="" />}
      >
        {children}
      </Screen>
    </main>
  )
}

export default AuthScreen
