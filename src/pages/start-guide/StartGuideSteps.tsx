import type { CSSProperties } from 'react'
import Button from '../../components/common/Button'
import type { StartGuide } from '../home/homeMock'
import './StartGuideSteps.css'

type StartGuideStepsProps = StartGuide & {
  /** 저축 목표가 아직 없으면 false. 기록하기 전에 목표부터 정하게 한다 */
  hasGoal?: boolean
  /** [기록하기]를 눌렀을 때 */
  onRecord?: () => void
  /** [저축 목표 정하기]를 눌렀을 때 (목표가 없을 때만 나온다) */
  onSetGoal?: () => void
  /** [물어보기]를 눌렀을 때 */
  onConsult?: () => void
}

/** 시작 가이드 화면의 내용. 할 일 두 가지와 어디까지 했는지 보여준다 */
function StartGuideSteps({
  recorded,
  consulted,
  hasGoal = true,
  onRecord,
  onSetGoal,
  onConsult,
}: StartGuideStepsProps) {
  const doneCount = Number(recorded) + Number(consulted)
  const steps = [
    {
      title: '첫 저축 기록하기',
      detail: recorded
        ? '얼마든 좋아'
        : '이번 달에 이미 저축한\n돈도 기록할 수 있어',
      done: recorded,
      action: hasGoal ? '기록하기' : '저축 목표 정하기',
      onClick: hasGoal ? onRecord : onSetGoal,
    },
    {
      title: '모아에게 물어보기',
      detail: consulted ? '첫 소비 상담을 마쳤어!' : '사고 싶은 게 있을 때',
      done: consulted,
      action: '물어보기',
      onClick: onConsult,
    },
  ]

  return (
    <section className="guide-steps" aria-label="시작 가이드">
      <p className="guide-steps__reward">
        미션 2개를 모두 완료하면 <strong>도토리 +20</strong>
      </p>
      <div
        className="guide-steps__bar"
        role="img"
        aria-label={`2개 중 ${doneCount}개 완료`}
        style={{ '--guide-done': `${doneCount * 50}%` } as CSSProperties}
      />
      <ol className="guide-steps__list">
        {steps.map(({ title, detail, done, action, onClick }) => (
          <li key={title} className="guide-steps__step">
            <div className="guide-steps__text">
              <h2 className="guide-steps__title">{title}</h2>
              <p className="guide-steps__detail">{detail}</p>
            </div>
            <Button
              className="guide-steps__button"
              disabled={done}
              onClick={onClick}
              aria-label={`${title} ${done ? '완료' : action}`}
            >
              {done ? '완료' : action}
            </Button>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default StartGuideSteps
