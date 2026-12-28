// 개발용 미리보기 (pnpm dev 후 /examples/screen-preview.html?theme=blue). 실제 앱에는 들어가지 않는다.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Screen, { type ScreenTheme } from '../src/components/screen/Screen'
import Chip from '../src/components/chip/Chip'

const theme = (new URLSearchParams(location.search).get('theme') ??
  'purple') as ScreenTheme

function Preview() {
  const [pay, setPay] = useState('한번에')
  return (
    <Screen
      theme={theme}
      title="소비 상담"
      subtitle="사기 전에 모아에게 물어봐!"
      mascot={
        <div
          style={{
            width: 96,
            height: 96,
            background: '#f5913e',
            borderRadius: '50%',
          }}
        />
      }
    >
      <p>결제 방법</p>
      <div style={{ display: 'flex', gap: 8 }}>
        {['한번에', '할부'].map((name) => (
          <Chip key={name} selected={pay === name} onClick={() => setPay(name)}>
            {name}
          </Chip>
        ))}
      </div>
    </Screen>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
