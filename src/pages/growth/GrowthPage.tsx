import type { ComponentProps } from 'react'
import Screen from '../../components/screen/Screen'
import GrowthDetail from './GrowthDetail'
import GrowthMoa from './GrowthMoa'
import { STAGES } from './stages'

type GrowthPageProps = ComponentProps<typeof GrowthDetail> & {
  /** 뒤로 버튼을 눌렀을 때 */
  onBack: () => void
}

/** 모아 성장 (2-15). 홈의 레벨 간판을 누르면 나온다 */
function GrowthPage({ onBack, ...growth }: GrowthPageProps) {
  const level = STAGES.findIndex(({ id }) => id === growth.stage)

  return (
    <Screen
      theme="blue"
      title="모아 성장"
      subtitle={'저축을 기록하고 경험치를 모으면\n모아가 무럭무럭 자라'}
      sign={`Lv.${level + 1} ${STAGES[level].name}`}
      mascot={<GrowthMoa stage={growth.stage} />}
      onBack={onBack}
    >
      <GrowthDetail {...growth} />
    </Screen>
  )
}

export default GrowthPage
