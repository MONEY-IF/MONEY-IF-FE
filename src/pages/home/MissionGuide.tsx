import { useEffect, useRef } from 'react'
import mission from '../../assets/home/mission.svg'
import { Shortcut } from './HomeShortcuts'
import './MissionGuide.css'

type MissionGuideProps = {
  /** 시작 가이드 두 가지 중에 끝낸 개수 */
  doneCount: number
  /** 미션 아이콘이 오른쪽 바로가기에서 몇 번째 줄인지 (0부터) */
  row: number
  /** 미션을 눌렀을 때 */
  onStart: () => void
  /** 아무 곳이나 눌러서 닫을 때. 미션을 눌러도 불린다 */
  onClose: () => void
}

/** 홈을 어둡게 하고 미션 아이콘만 밝게 보여주는 안내. 언제 보여줄지는 useMissionGuide가 정한다 */
function MissionGuide({ doneCount, row, onStart, onClose }: MissionGuideProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [title, detail] =
    doneCount === 0
      ? ['여기서 미션을 시작해 봐', '두 개를 다 하면 도토리 20개를 줄게']
      : ['미션이 하나 남았어', '마저 하면 도토리 20개를 줄게']

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    // 열리자마자 미션 버튼에 테두리가 생기지 않게 창 자체를 고른다
    dialog.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      className="mission-guide"
      aria-label="미션 안내"
      tabIndex={-1}
      onClick={onClose}
      onClose={onClose}
    >
      <div className={`mission-guide__spot mission-guide__spot--row-${row}`}>
        <p className="mission-guide__talk">
          <strong>{title}</strong>
          <span>{detail}</span>
        </p>
        <Shortcut icon={mission} name="미션" alert onClick={onStart} />
      </div>
      <button type="button" className="mission-guide__close">
        아무 곳이나 누르면 닫혀
      </button>
    </dialog>
  )
}

export default MissionGuide
