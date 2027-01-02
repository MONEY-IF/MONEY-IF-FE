import { useState } from 'react'
import { useNavigate } from 'react-router'
import TermsPage from '../terms/TermsPage'
import MeetMoaPage from '../meet-moa/MeetMoaPage'
import EmailSignupPage, { EmailSignupError } from './EmailSignupPage'
import './SignupPreviewFlow.css'

/** 서버 연결 전 화면 흐름 확인용. 계정을 만들거나 입력 정보를 저장하지 않는다. */
export default function SignupPreviewFlow() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'signup' | 'terms' | 'meet' | 'done'>(
    'signup',
  )
  return (
    <>
      <div className="signup-preview-notice" role="status">
        가입 미리보기 · 실제 계정이 생성되지 않아요 · 인증번호 123456
      </div>
      {step === 'signup' && (
        <EmailSignupPage
          requestCode={async () => ({
            expiresInSeconds: 300,
            retryAfterSeconds: 30,
          })}
          verifyCode={async (_email, code) => {
            if (code !== '123456') throw new EmailSignupError('invalid-code')
          }}
          onBack={() => navigate('/welcome')}
          onLogin={() => navigate('/login')}
          onNext={() => setStep('terms')}
        />
      )}
      {step === 'terms' && (
        <TermsPage
          onRestart={() => navigate('/welcome')}
          onAgree={() => setStep('meet')}
        />
      )}
      {step === 'meet' && <MeetMoaPage onDone={() => setStep('done')} />}
      {step === 'done' && (
        <main className="signup-preview-done">
          <h1>미리보기를 마쳤어</h1>
          <p>실제 가입은 서버 연결 후 이용할 수 있어.</p>
          <button onClick={() => navigate('/welcome')}>처음으로</button>
        </main>
      )}
    </>
  )
}
