import { useState } from 'react'
import { hasHiddenWon, wonParts } from './formatWon'

type WonProps = {
  won: number
  /** 큰 금액에서 뒷부분을 작게 쓴다 */
  split?: boolean
}

/** 금액. 1억이 넘어서 '만'까지만 썼으면 눌러서 끝자리까지 볼 수 있다 */
export default function Won({ won, split = false }: WonProps) {
  const [full, setFull] = useState(false)
  const [major, minor] = wonParts(won, full)
  const text = (
    <>
      {major} {minor && split ? <small>{minor}</small> : minor}
    </>
  )
  if (!hasHiddenWon(won)) return text
  return (
    <button
      type="button"
      className="consult-won"
      aria-expanded={full}
      onClick={() => setFull(!full)}
    >
      {text}
    </button>
  )
}
