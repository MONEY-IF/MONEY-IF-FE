import { useContext, useRef, useState } from 'react'
import chart from '../../assets/consult/chart.svg'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import Chevron from './Chevron'
import GraphSheet from './GraphSheet'
import EffectValue from './EffectValue'
import type { Verdict } from './judgeMock'
import { LEVELS } from './levels'
import { moaImage } from './moaImages'
import { SideContext } from './sideContext'
import Stamp from './Stamp'
import { transition } from './transition'
import Won from './Won'

/** 판정에 맞는 모아 얼굴 */
export function Face({ level }: { level: Verdict['level'] }) {
  const face = moaImage(`face-${level}`)
  return (
    <div className="consult-result__face">
      {face && <img src={face} alt="" />}
      {level !== 'safe' && (
        <svg width="9" height="12" viewBox="0 0 9 12" aria-hidden="true">
          <path
            d="M4.5 1C5.8 3.5 8 5.4 8 7.6A3.5 3.5 0 0 1 1 7.6C1 5.4 3.2 3.5 4.5 1Z"
            fill="#9fd8f2"
            stroke="#4f8fb0"
            strokeWidth="1.1"
          />
        </svg>
      )}
    </div>
  )
}

type ResultStepProps = {
  verdict: Verdict
  /** 이전 대화. 보기만 하고 결정할 수 없다 */
  past?: boolean
  onOpenOthers?: () => void
  onDecide?: () => void
}

/** 3-6 판정 결과. 네 가지 판정은 색과 글만 다르다 */
export default function ResultStep({
  verdict,
  past = false,
  onOpenOthers,
  onDecide,
}: ResultStepProps) {
  const { level, item, amount, available } = verdict
  const side = useContext(SideContext)
  const [graphOpen, setGraphOpen] = useState(false)
  const graphButtonRef = useRef<HTMLButtonElement>(null)
  const gap = available - amount
  const closeGraph = () => {
    const close = () => {
      setGraphOpen(false)
      graphButtonRef.current?.focus()
    }
    // 휴대폰의 시트는 스스로 내려간 다음에 닫는다
    if (side) transition('close', close)
    else close()
  }

  return (
    <div className="consult-result" data-level={level}>
      <div className="consult-result__say">
        <Face level={level} />
        <div>
          <strong className="consult-result__tag">{LEVELS[level].name}</strong>
          <Bubble>{LEVELS[level].line}</Bubble>
        </div>
      </div>

      <section className="consult-receipt">
        <div className="consult-receipt__paper">
          <header>
            <h2 className="consult-card__title">소비 판정서</h2>
            <p>
              <span>{verdict.date.replaceAll('-', '.')}</span>
              <span>No.{verdict.no}</span>
            </p>
          </header>
          <dl className="consult-dash">
            <div>
              <dt>{item}</dt>
              <dd>
                <Won won={amount} split />
              </dd>
            </div>
            <div>
              <dt>저축 지키며 쓸 수 있는 돈</dt>
              <dd>
                <Won won={available} split />
              </dd>
            </div>
          </dl>
          <h3>이대로 사면</h3>
          <dl>
            {verdict.effects.map((effect) => (
              <div key={effect.label}>
                <dt>{effect.label}</dt>
                <EffectValue {...effect} />
              </div>
            ))}
          </dl>
          <p className="consult-receipt__total consult-dash">
            판정
            <Stamp />
            <strong>
              <Won won={Math.abs(gap)} /> {gap < 0 ? '초과' : '여유'}
            </strong>
          </p>
          {!side && (
            <button
              type="button"
              className="consult-receipt__graph"
              onClick={() => setGraphOpen(true)}
            >
              <img src={chart} alt="" />
              판정 그래프 확인하기
              <Chevron />
            </button>
          )}
        </div>
      </section>

      {side && past && (
        <button
          ref={graphButtonRef}
          type="button"
          className="consult-graphbutton"
          aria-expanded={graphOpen}
          onClick={() => (graphOpen ? closeGraph() : setGraphOpen(true))}
        >
          판정 그래프 {graphOpen ? '닫기' : '확인하기'}
        </button>
      )}

      {!past && (
        <div className="consult-actions consult-bottom">
          {level !== 'safe' && (
            <Button variant="secondary" onClick={onOpenOthers}>
              다른 방법 보기
            </Button>
          )}
          <Button onClick={onDecide}>결정하기</Button>
        </div>
      )}

      {/* PC에서 방금 나온 판정은 그래프가 옆 칸에 늘 보인다 */}
      {(graphOpen || (side && !past)) && (
        <GraphSheet
          verdict={verdict}
          past={past}
          face={<Face level={level} />}
          onClose={closeGraph}
        />
      )}
    </div>
  )
}
