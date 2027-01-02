import type { ReactNode } from 'react'
import Screen from '../../components/screen/Screen'
import GrowthMoa from '../growth/GrowthMoa'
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
  return (
    <main className="finance">
      <Screen
        theme="pink"
        mascot={<GrowthMoa stage={mockHome.growth.stage} />}
        {...props}
      />
    </main>
  )
}

export default FinanceScreen
