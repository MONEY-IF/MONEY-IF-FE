// 개발용 미리보기 (pnpm dev 후 /examples/terms-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면은 설명과 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 ?phone)만 놓는다.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import SignupSteps from '../src/components/signup-steps/SignupSteps'
import TermsPage from '../src/pages/terms/TermsPage'

const tell = (message: string) => parent.postMessage(message, location.origin)

function Outside() {
  const [message, setMessage] = useState('아직 누른 것이 없어요')

  useEffect(() => {
    const listen = ({ data, origin }: MessageEvent) => {
      if (origin === location.origin && typeof data === 'string')
        setMessage(data)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])

  return (
    <div className="preview">
      <section>
        <h1>약관 동의</h1>
        <p>버튼을 누르면 무슨 일이 일어날지 여기에 나와요.</p>
        <output>{message}</output>
        <h1>진행 단계</h1>
        {[1, 2, 3, 4].map((step) => (
          <SignupSteps key={step} current={step} />
        ))}
      </section>
      <iframe title="휴대폰 화면" src="?phone" />
    </div>
  )
}

// 서버 대신 2초 동안 저장하는 척한다. 그동안 체크와 버튼이 안 눌려야 한다
function Phone() {
  const [saving, setSaving] = useState(false)

  return (
    <TermsPage
      saving={saving}
      onAgree={({ NOTIFICATION }) => {
        setSaving(true)
        tell('저장하는 중 (2초)')
        setTimeout(() => {
          setSaving(false)
          tell(`가입 진행. 알림·이메일 ${NOTIFICATION ? '받음' : '안 받음'}`)
        }, 2000)
      }}
      onRestart={() => tell('[처음으로] 첫 소개 화면으로 이동')}
      onOpenDetail={(id) => tell(`[보기] ${id} 전문 열기`)}
    />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {new URLSearchParams(location.search).has('phone') ? (
      <Phone />
    ) : (
      <Outside />
    )}
  </StrictMode>,
)
