import { useContext, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import shield from '../../assets/consult/shield.svg'
import wallet from '../../assets/consult/wallet.svg'
import { moaImage } from './moaImages'
import { SideContext } from './sideContext'
import Won from './Won'

type SidePartProps = {
  /** PC 옆 칸의 이름표 */
  tag: string
  children: ReactNode
}

/** PC 옆 칸 하나 */
export function SidePanel({ tag, children }: SidePartProps) {
  const id = useId()
  return (
    <aside className="consult-side" aria-labelledby={id}>
      <h2 id={id} className="consult-sheet__tag">
        {tag}
      </h2>
      <div className="consult-side__body">{children}</div>
    </aside>
  )
}

/** 휴대폰에는 없고 PC에만 있는 내용 */
export function SideOnly({ children }: { children: ReactNode }) {
  return useContext(SideContext) && children
}

/** 단계의 카드와 버튼. 휴대폰은 말풍선 아래에, PC는 옆 칸에 그린다 */
export default function SidePart({ tag, children }: SidePartProps) {
  const side = useContext(SideContext)
  if (!side) return children
  return (
    side.slot &&
    createPortal(
      <SidePanel key={tag} tag={tag}>
        {children}
      </SidePanel>,
      side.slot,
    )
  )
}

/** 옆 칸에서 모아가 하는 말 */
export function SideSay({ children }: { children: ReactNode }) {
  const face = moaImage('profile')
  return (
    <div className="consult-side__say">
      <span>{face && <img src={face} alt="" />}</span>
      <p>{children}</p>
    </div>
  )
}

type SideFundsProps = {
  balance: number
  keep: number
  /** 모아가 하는 말 */
  children: ReactNode
}

/** 계산에 쓸 돈. PC 옆 칸에만 있다 */
export function SideFunds({ balance, keep, children }: SideFundsProps) {
  if (!useContext(SideContext)) return null
  return (
    <>
      <section className="consult-side__funds">
        <h3>이 돈으로 계산할게</h3>
        <p>
          <img src={wallet} alt="" />
          통장 잔액
          <strong>
            <Won won={balance} />
          </strong>
        </p>
        <p>
          <img src={shield} alt="" />꼭 남길 돈
          <strong>
            <Won won={keep} />
          </strong>
        </p>
      </section>
      <SideSay>{children}</SideSay>
    </>
  )
}
