import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import { useWide } from '../../hooks/useWide'
import GrowthMoa from '../growth/GrowthMoa'
import { transition } from '../consult/transition'
import { mockHome } from '../home/homeMock'
import './Finance.css'

type FinanceScreenProps = {
  title: string
  subtitle: string
  onBack: () => void
  children: ReactNode
}

/** 재정 프로필 화면들의 틀 */
function FinanceScreen(props: FinanceScreenProps) {
  const navigate = useNavigate()
  const wide = useWide()

  return (
    <>
      <main className="finance">
        <Screen
          theme="pink"
          mascot={<GrowthMoa stage={mockHome.growth.stage} />}
          {...props}
        />
      </main>
      {/* 시안의 휴대폰 화면에는 메뉴가 없다 */}
      {wide && (
        <NavMenu
          current="me"
          // 꾸미기, 내 정보는 화면이 생기면 연결한다
          onSelect={(tab) => {
            if (tab === 'home') transition('back', () => navigate('/'))
            if (tab === 'consult')
              transition('open', () => navigate('/consult'))
          }}
          onRecord={() => {}}
          info={{ ...mockHome.counters, ...mockHome.pcMenu }}
        />
      )}
    </>
  )
}

export default FinanceScreen
