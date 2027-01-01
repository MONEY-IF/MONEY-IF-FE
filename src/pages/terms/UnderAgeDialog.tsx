import Button from '../../components/common/Button'
import Dialog from '../../components/dialog/Dialog'
import './UnderAgeDialog.css'

type UnderAgeDialogProps = {
  open: boolean
  /** [처음으로]를 눌렀을 때. 첫 소개 화면으로 돌아간다 */
  onRestart: () => void
  /** [다시 확인]을 눌렀을 때. 팝업만 닫고 체크한 것은 그대로 둔다 */
  onClose: () => void
}

/** 만 14세 이상을 체크하지 않고 [동의하고 시작]을 눌렀을 때 뜨는 안내 */
function UnderAgeDialog({ open, onRestart, onClose }: UnderAgeDialogProps) {
  return (
    <Dialog open={open} title="만 14세부터 쓸 수 있어" onClose={onClose}>
      <div className="under-age">
        <p className="under-age__detail">만 14세 이상인지 다시 확인해 줘</p>
        <div className="under-age__actions">
          <Button className="under-age__restart" onClick={onRestart}>
            처음으로
          </Button>
          <Button className="under-age__check" onClick={onClose}>
            다시 확인
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

export default UnderAgeDialog
