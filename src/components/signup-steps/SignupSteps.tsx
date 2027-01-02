import { Fragment, type CSSProperties } from 'react'
import './SignupSteps.css'

// 시안에는 5번 '알림'도 있다. 알림 켜기 화면(1-7)을 만들 때 뒤에 추가하면 5칸이 된다
const STEPS = ['가입', '인사', '목표', '저축일']

type SignupStepsProps = {
  /** 지금 몇 번째 단계인지. 1부터 센다 */
  current: number
}

/** 가입할 때 화면 위에 보이는 진행 단계. 지금 단계만 이름이 보인다 */
function SignupSteps({ current }: SignupStepsProps) {
  return (
    <div
      className="signup-steps"
      role="img"
      aria-label={`${STEPS.length}단계 중 ${current}단계, ${STEPS[current - 1]}`}
      style={{ '--count': STEPS.length } as CSSProperties}
    >
      {STEPS.map((name, index) => {
        const step = index + 1
        const state =
          step === current ? 'now' : step < current ? 'done' : 'next'
        return (
          <Fragment key={name}>
            {index > 0 && (
              <span
                className={`signup-steps__line ${step <= current ? 'signup-steps__line--done' : ''}`}
              />
            )}
            <span className={`signup-steps__step signup-steps__step--${state}`}>
              <span className="signup-steps__number">{step}</span>
              {state === 'now' && (
                <span className="signup-steps__name">{name}</span>
              )}
            </span>
          </Fragment>
        )
      })}
    </div>
  )
}

export default SignupSteps
