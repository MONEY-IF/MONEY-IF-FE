import { useEffect, useRef, useState, type FormEvent } from 'react'
import Button from '../../components/common/Button'
import Moa from '../../components/moa/Moa'
import Screen from '../../components/screen/Screen'
import SignupSteps from '../../components/signup-steps/SignupSteps'
import './EmailSignupPage.css'

export type VerificationResult = {
  expiresInSeconds: number
  retryAfterSeconds: number
}
export type EmailSignupErrorCode =
  | 'already-registered'
  | 'kakao-account'
  | 'invalid-code'
  | 'expired-code'
  | 'too-many-attempts'
  | 'rate-limited'
export class EmailSignupError extends Error {
  code: EmailSignupErrorCode
  retryAfterSeconds: number
  constructor(code: EmailSignupErrorCode, retryAfterSeconds = 0) {
    super(code)
    this.code = code
    this.retryAfterSeconds = retryAfterSeconds
  }
}
type Props = {
  requestCode: (email: string) => Promise<VerificationResult>
  verifyCode: (email: string, code: string) => Promise<void>
  /** 비밀번호는 저장하지 않고 상위 가입 흐름에만 전달한다. */
  onNext: (credentials: { email: string; password: string }) => void
  onBack: () => void
  onLogin?: () => void
}
type Stage = 'email' | 'code' | 'password'
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validPassword = (value: string) =>
  value.length >= 8 && /[a-zA-Z]/.test(value) && /[0-9]/.test(value)
const secondsLeft = (until: number, now: number) =>
  Math.max(0, Math.ceil((until - now) / 1000))

export default function EmailSignupPage({
  requestCode,
  verifyCode,
  onNext,
  onBack,
  onLogin,
}: Props) {
  const [stage, setStage] = useState<Stage>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [error, setError] = useState('')
  const [accountError, setAccountError] = useState(false)
  const [pending, setPending] = useState(false)
  const [expiresAt, setExpiresAt] = useState(0)
  const [retryAt, setRetryAt] = useState(0)
  const [now, setNow] = useState(0)
  const inFlight = useRef(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [stage])
  const remaining = secondsLeft(expiresAt, now)
  const retryRemaining = secondsLeft(retryAt, now)

  async function sendCode() {
    if (inFlight.current || Date.now() < retryAt) return
    if (!validEmail(email.trim())) {
      setError('이메일 형식을 확인해 줘')
      return
    }
    inFlight.current = true
    setPending(true)
    setError('')
    setAccountError(false)
    try {
      const result = await requestCode(email.trim())
      const current = Date.now()
      setNow(current)
      setExpiresAt(current + result.expiresInSeconds * 1000)
      setRetryAt(current + result.retryAfterSeconds * 1000)
      setCode('')
      setStage('code')
    } catch (cause) {
      if (
        cause instanceof EmailSignupError &&
        cause.code === 'already-registered'
      ) {
        setError('이미 가입된 이메일이야. 로그인해 줘')
        setAccountError(true)
      } else if (
        cause instanceof EmailSignupError &&
        cause.code === 'kakao-account'
      ) {
        setError('카카오로 가입한 이메일이야. 카카오로 로그인해 줘')
        setAccountError(true)
      } else if (
        cause instanceof EmailSignupError &&
        cause.code === 'rate-limited'
      ) {
        const current = Date.now()
        setNow(current)
        setRetryAt(current + cause.retryAfterSeconds * 1000)
        setError('잠시 후 다시 시도해 줘')
      } else setError('인증번호를 보내지 못했어. 다시 시도해 줘')
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  async function checkCode() {
    if (inFlight.current || !/^\d{6}$/.test(code)) return
    if (Date.now() >= expiresAt) {
      setError('인증번호가 만료됐어. 다시 받아 줘')
      return
    }
    inFlight.current = true
    setPending(true)
    setError('')
    try {
      await verifyCode(email.trim(), code)
      setCode('')
      setStage('password')
    } catch (cause) {
      if (cause instanceof EmailSignupError && cause.code === 'expired-code')
        setError('인증번호가 만료됐어. 다시 받아 줘')
      else if (
        cause instanceof EmailSignupError &&
        cause.code === 'too-many-attempts'
      )
        setError('인증 시도 횟수를 넘었어. 인증번호를 다시 받아 줘')
      else if (
        cause instanceof EmailSignupError &&
        cause.code === 'invalid-code'
      )
        setError('인증번호가 맞지 않아. 다시 확인해 줘')
      else setError('인증하지 못했어. 다시 시도해 줘')
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }
  function back() {
    if (pending) return
    setError('')
    setAccountError(false)
    if (stage === 'password') {
      setPassword('')
      setConfirmation('')
      setStage('code')
    } else if (stage === 'code') {
      setCode('')
      setStage('email')
    } else onBack()
  }
  function next(event: FormEvent) {
    event.preventDefault()
    if (
      stage === 'password' &&
      validPassword(password) &&
      password === confirmation &&
      !pending
    )
      onNext({ email: email.trim(), password })
  }

  const subtitle =
    stage === 'email'
      ? '먼저 이메일을 확인할게'
      : stage === 'code'
        ? '이메일로 6자리 인증번호를 보냈어'
        : '이제 비밀번호만 정하면 돼'
  return (
    <div className="email-signup">
      <div className="email-signup__steps">
        <SignupSteps current={1} />
      </div>
      <Screen
        theme="yellow"
        title="이메일로 시작하기"
        subtitle={subtitle}
        onBack={back}
        mascot={<Moa stage="baby" className="email-signup__moa" />}
      >
        <form className="email-signup__form" onSubmit={next} noValidate>
          <div className="email-signup__fields">
            <label className="email-signup__label" htmlFor="signup-email">
              이메일
            </label>
            <div className="email-signup__input-row">
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="이메일을 입력해 줘"
                value={email}
                disabled={stage !== 'email' || pending}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                  setAccountError(false)
                }}
              />
              {stage !== 'password' ? (
                <button
                  className="email-signup__small"
                  type="button"
                  disabled={pending || retryRemaining > 0}
                  onClick={() => void sendCode()}
                >
                  {stage === 'email' ? '인증번호 받기' : '다시 받기'}
                </button>
              ) : (
                <span className="email-signup__verified">인증 완료</span>
              )}
            </div>
            {stage === 'code' && (
              <>
                <label className="email-signup__label" htmlFor="signup-code">
                  인증번호 6자리
                </label>
                <div className="email-signup__input-row">
                  <input
                    id="signup-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    maxLength={6}
                    onChange={(e) => {
                      setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setError('')
                    }}
                    disabled={pending}
                  />
                  <span className="email-signup__timer">
                    {Math.floor(remaining / 60)}:
                    {String(remaining % 60).padStart(2, '0')}
                  </span>
                  <button
                    className="email-signup__small"
                    type="button"
                    onClick={() => void checkCode()}
                    disabled={pending || code.length !== 6 || remaining === 0}
                  >
                    확인
                  </button>
                </div>
                <p className="email-signup__hint">
                  메일이 안 오면 스팸함도 확인해 줘
                  {retryRemaining > 0
                    ? ` · ${retryRemaining}초 후 다시 받을 수 있어`
                    : ''}
                </p>
              </>
            )}
            {stage !== 'code' && (
              <>
                <label
                  className="email-signup__label"
                  htmlFor="signup-password"
                >
                  비밀번호
                </label>
                <div className="email-signup__input-row">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={
                      stage === 'email'
                        ? '이메일 인증 후 이용할 수 있어'
                        : '비밀번호를 입력해 줘'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={stage !== 'password'}
                  />
                  {stage === 'password' && (
                    <button
                      className="email-signup__show"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? '비밀번호 숨기기' : '비밀번호 보기'
                      }
                    >
                      {showPassword ? '숨기기' : '보기'}
                    </button>
                  )}
                </div>
              </>
            )}
            {stage === 'password' && (
              <>
                <label
                  className="email-signup__label"
                  htmlFor="signup-confirmation"
                >
                  비밀번호 확인
                </label>
                <div className="email-signup__input-row">
                  <input
                    id="signup-confirmation"
                    type={showConfirmation ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                  />
                  <button
                    className="email-signup__show"
                    type="button"
                    onClick={() => setShowConfirmation(!showConfirmation)}
                    aria-label={
                      showConfirmation
                        ? '비밀번호 확인 숨기기'
                        : '비밀번호 확인 보기'
                    }
                  >
                    {showConfirmation ? '숨기기' : '보기'}
                  </button>
                </div>
                <p className="email-signup__hint">
                  영문과 숫자를 포함해 8자 이상 입력해 줘
                </p>
                {confirmation && confirmation !== password && (
                  <p className="email-signup__error">비밀번호가 서로 달라</p>
                )}
              </>
            )}
            {error && (
              <p className="email-signup__error" role="alert">
                {error}
              </p>
            )}
            {accountError && onLogin && (
              <button
                className="email-signup__login"
                type="button"
                onClick={onLogin}
              >
                로그인으로 가기
              </button>
            )}
          </div>
          <Button
            className="email-signup__next"
            type="submit"
            fullWidth
            disabled={
              stage !== 'password' ||
              !validPassword(password) ||
              password !== confirmation ||
              pending
            }
          >
            다음
          </Button>
        </form>
      </Screen>
    </div>
  )
}
