/** 계산에 쓸 준비가 된 것 */
export function Check() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="11" fill="#77573f" />
      <path
        d="M6 11.5L9.5 14.8L16 8"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 계산하지 못한 것 */
export function Alert() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path
        d="M11 3.2V12.4M11 18.6V18.7"
        stroke="#a8344a"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
