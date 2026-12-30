import type { CSSProperties } from 'react'
import heart from '../../assets/growth/heart.svg'
import Button from '../../components/common/Button'
import type { MoaGrowth } from '../home/homeMock'
import './GrowthDetail.css'

// 모아 그림은 저장소에 없다 (src/assets/moa-still/.gitignore). 파일이 없으면 메달만 보인다
const moaImages = import.meta.glob<string>(
  '../../assets/moa-still/growth-*.png',
  { eager: true, import: 'default' },
)

/** 단계마다 필요한 경험치 (정책 4-06) */
const STAGES: { id: MoaGrowth['stage']; name: string; from: number }[] = [
  { id: 'baby', name: '아기 모아', from: 0 },
  { id: 'kid', name: '꼬마 모아', from: 100 },
  { id: 'teen', name: '청소년 모아', from: 300 },
  { id: 'adult', name: '어른 모아', from: 600 },
]

type GrowthDetailProps = {
  /** 지금 성장 단계 */
  stage: MoaGrowth['stage']
  /** 다음 단계까지 얼마나 왔는지(%). 어른 모아는 100 */
  percent: number
  /** 지금까지 모은 경험치 */
  experience: number
  /** [저축 기록하기]를 눌렀을 때 */
  onRecord?: () => void
}

/** 성장 단계 화면의 내용. 지금 경험치와 네 단계 중 어디에 있는지 보여준다 */
function GrowthDetail({
  stage,
  percent,
  experience,
  onRecord,
}: GrowthDetailProps) {
  const current = STAGES.findIndex(({ id }) => id === stage)
  const next = STAGES[current + 1]
  const left = (from: number) => (from - experience).toLocaleString('ko-KR')

  return (
    <div className="growth">
      <section className="growth__now" aria-label="지금 경험치">
        <p className="growth__experience">
          <img src={heart} alt="경험치" />
          <strong>{experience.toLocaleString('ko-KR')}</strong>
          <span>
            {next ? `${next.name}까지 경험치 ${left(next.from)}` : '다 자랐어!'}
          </span>
        </p>
        <div
          className="growth__bar"
          role="img"
          aria-label={next ? `${next.name}까지 ${percent}%` : '성장 완료'}
          style={{ '--growth-percent': `${percent}%` } as CSSProperties}
        />
      </section>

      <ol className="growth__stages" aria-label="성장 단계">
        {STAGES.map(({ id, name, from }, i) => {
          const moa = moaImages[`../../assets/moa-still/growth-${id}.png`]
          const state = i < current ? 'past' : i === current ? 'now' : 'later'
          return (
            <li
              key={id}
              className={`growth__stage growth__stage--${state}`}
              aria-current={state === 'now' ? 'step' : undefined}
            >
              <span className={`growth__medal growth__medal--${id}`}>
                {moa && <img src={moa} alt="" />}
              </span>
              <div>
                <h2 className="growth__name">{name}</h2>
                <p className="growth__from">
                  {from === 0 ? '처음 만났을 때' : `경험치 ${from}`}
                </p>
              </div>
              <span className="growth__state">
                {state === 'past' && '지나왔어'}
                {state === 'now' && '지금'}
                {state === 'later' && `${left(from)} 남았어`}
              </span>
            </li>
          )
        })}
      </ol>

      <p className="growth__note">
        {next
          ? '저축해서 받은 경험치는 줄지 않아'
          : '경험치는 앞으로도 계속 쌓여'}
      </p>
      <Button className="growth__record" fullWidth onClick={onRecord}>
        저축 기록하기
      </Button>
    </div>
  )
}

export default GrowthDetail
