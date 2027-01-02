import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import warning from '../../assets/auth/warning.svg'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/dialog/ConfirmDialog'
import { toast } from '../../components/toast/toast'
import { transition } from '../consult/transition'
import AuthScreen from './AuthScreen'
import KakaoButton from './KakaoButton'
import KakaoIcon from './KakaoIcon'
import { login } from './login'
import './LoginPage.css'

/** 이만큼 이어서 틀리면 비밀번호 찾기를 권한다 */
const TOO_MANY = 5

const FAILED = {
  offline: '인터넷이 끊겼어. 다시 연결되면 눌러 줘',
  server: '서버에 문제가 생겼어. 잠시 후에 다시 시도해 줘',
}

/** 로그인 (1-2). 로그인이 풀려서 올 때는 state에 expired: true와 돌아갈 주소 from을 넣어 연다 */
function LoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const expired = state?.expired === true
  const errorId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [wrong, setWrong] = useState(false)
  const [wrongCount, setWrongCount] = useState(0)
  const [askFind, setAskFind] = useState(false)
  const [askKakao, setAskKakao] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  // 보내는 동안 꺼진 버튼은 포커스를 잃는다. 실패했으면 팝업이 열리기 전에 되돌린다
  const sent = useRef(false)
  useLayoutEffect(() => {
    if (!loading && sent.current && document.activeElement === document.body)
      form.current?.querySelector<HTMLElement>('[type=submit]')?.focus()
  }, [loading])

  const submit = async () => {
    if (loading) return
    sent.current = true
    setLoading(true)
    const result = await login(email.trim(), password)
    if (!form.current) return // 기다리는 동안 다른 화면으로 나갔다
    setLoading(false)
    if (result === 'ok') {
      transition('open', () => navigate(state?.from ?? '/', { replace: true }))
      return
    }
    if (result === 'kakao') return setAskKakao(true)
    if (result !== 'wrong') return toast.fail(FAILED[result])
    setWrong(true)
    setWrongCount(wrongCount + 1)
    setAskFind((wrongCount + 1) % TOO_MANY === 0)
  }

  const line = expired
    ? '로그인 유지 기간이 만료됐어.\n다시 로그인해 줘'
    : '모아가 기다리고 있었어'
  const invalid = {
    'aria-invalid': wrong || undefined,
    'aria-describedby': wrong ? errorId : undefined,
  }

  return (
    <AuthScreen
      title="다시 만나서 반가워"
      line={line}
      talk={wrong ? '천천히 다시 적어 볼까?' : line}
      onBack={() =>
        transition('back', () => navigate('/welcome', { replace: true }))
      }
    >
      <form
        ref={form}
        className="login"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label className="login__label" htmlFor="login-email">
          이메일
        </label>
        <input
          id="login-email"
          className="login__input"
          type="email"
          name="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setWrong(false)
          }}
          {...invalid}
        />

        <label className="login__label" htmlFor="login-password">
          비밀번호
        </label>
        <div className="login__password">
          <input
            id="login-password"
            className="login__input"
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setWrong(false)
            }}
            {...invalid}
          />
          <button
            type="button"
            className="login__link login__show"
            aria-label="비밀번호 보기"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            보기
          </button>
        </div>

        <div className="login__help">
          <p id={errorId} className="login__error" role="alert">
            {wrong && (
              <>
                <img src={warning} alt="" />
                이메일이나 비밀번호가 맞지 않아
              </>
            )}
          </p>
          {/* 비밀번호 찾기 화면이 생기면 연결한다 */}
          <button type="button" className="login__link">
            비밀번호 찾기
          </button>
        </div>

        <Button
          type="submit"
          className="auth-button auth-button--dark"
          fullWidth
          loading={loading}
          disabled={!email.trim() || !password}
        >
          로그인
        </Button>
      </form>

      <p className="login__or">또는</p>
      <KakaoButton className="auth-button auth-button--line login__kakao" />
      <button
        type="button"
        className="login__link login__signup"
        onClick={() => transition('open', () => navigate('/signup-preview'))}
      >
        이메일로 가입하기
      </button>

      {/* 비밀번호 찾기 화면이 생기면 [비밀번호 찾기]에서 연결한다 */}
      <ConfirmDialog
        open={askFind}
        title="비밀번호가 기억 안 나?"
        detail="새 비밀번호로 바꿀 수 있어"
        cancel="다시 적기"
        onCancel={() => setAskFind(false)}
        confirm="비밀번호 찾기"
        onConfirm={() => setAskFind(false)}
      />
      <ConfirmDialog
        open={askKakao}
        title="카카오로 가입했어"
        detail="비밀번호 없이 바로 들어갈 수 있어"
        cancel="닫기"
        onCancel={() => setAskKakao(false)}
        confirm={
          <>
            <KakaoIcon />
            카카오 로그인
          </>
        }
        onConfirm={() => {
          setAskKakao(false)
          document.querySelector<HTMLElement>('.login__kakao')?.click()
        }}
      />
    </AuthScreen>
  )
}

export default LoginPage
