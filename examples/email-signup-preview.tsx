import { createRoot } from 'react-dom/client'
import EmailSignupPage, {
  EmailSignupError,
} from '../src/pages/auth/EmailSignupPage'
import '../src/index.css'

createRoot(document.getElementById('root')!).render(
  <EmailSignupPage
    requestCode={async () => ({ expiresInSeconds: 180, retryAfterSeconds: 30 })}
    verifyCode={async (_email, code) => {
      if (code !== '123456') throw new EmailSignupError('invalid-code')
    }}
    onNext={() => window.alert('미리보기: 다음 단계')}
    onBack={() => window.alert('미리보기: 이전 화면')}
  />,
)
