import book from '../../assets/consult/history.svg'

/** 입력창 위의 [이전 대화] */
export default function HistoryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="consult-historybutton consult-bottom"
      onClick={onClick}
    >
      <img src={book} alt="" />
      이전 대화
    </button>
  )
}
