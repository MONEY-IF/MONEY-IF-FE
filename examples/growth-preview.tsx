// 개발용 미리보기 (pnpm dev 후 /examples/growth-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import GrowthDetail from '../src/pages/growth/GrowthDetail'
import StartGuideSteps from '../src/pages/start-guide/StartGuideSteps'

const log = (message: string) => () => console.log(message)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GrowthDetail
      stage="kid"
      percent={72}
      experience={244}
      onRecord={log('저축 기록하기')}
    />
    <GrowthDetail stage="adult" percent={100} experience={1640} />
    <GrowthDetail stage="baby" percent={0} experience={0} />
    <StartGuideSteps
      recorded={false}
      consulted={false}
      onRecord={log('기록하기')}
      onConsult={log('물어보기')}
    />
    <StartGuideSteps
      recorded={false}
      consulted={false}
      hasGoal={false}
      onSetGoal={log('저축 목표 정하기')}
      onConsult={log('물어보기')}
    />
    <StartGuideSteps
      recorded={false}
      consulted
      onRecord={log('기록하기')}
      onConsult={log('물어보기')}
    />
  </StrictMode>,
)
