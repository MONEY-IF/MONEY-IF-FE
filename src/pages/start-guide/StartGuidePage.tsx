import type { ComponentProps } from 'react'
import Screen from '../../components/screen/Screen'
import GrowthMoa from '../growth/GrowthMoa'
import type { MoaGrowth } from '../home/homeMock'
import StartGuideSteps from './StartGuideSteps'

type StartGuidePageProps = ComponentProps<typeof StartGuideSteps> & {
  /** 지금 모아의 성장 단계 */
  stage: MoaGrowth['stage']
  /** 뒤로 버튼을 눌렀을 때 */
  onBack: () => void
}

/** 시작 가이드 (1-10). 처음 온 사람이 홈의 미션 아이콘을 누르면 나온다 */
function StartGuidePage({ stage, onBack, ...steps }: StartGuidePageProps) {
  return (
    <Screen
      theme="green"
      title="미션"
      subtitle="모아와 친해지는 첫걸음이야"
      sign="시작 가이드"
      mascot={<GrowthMoa stage={stage} />}
      onBack={onBack}
    >
      <StartGuideSteps {...steps} />
    </Screen>
  )
}

export default StartGuidePage
