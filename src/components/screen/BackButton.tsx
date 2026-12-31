/** 제목 왼쪽의 뒤로 버튼 */
export default function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="back-button"
      aria-label="뒤로"
      onClick={onClick}
    >
      <svg width="10" height="17" viewBox="0 0 10 17" fill="none">
        <path
          d="M8.5 1.5L1.5 8.5L8.5 15.5"
          stroke="#4a3024"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
