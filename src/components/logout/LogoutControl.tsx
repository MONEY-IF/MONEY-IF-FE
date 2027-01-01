import { useRef, useState } from 'react'
import Button from '../common/Button'
import Dialog from '../dialog/Dialog'
import './LogoutControl.css'

type LogoutControlProps = {
  /** 실제 로그아웃과 성공 후 이동은 인증 흐름에서 제공한다. */
  onLogout: () => Promise<void>
}

export default function LogoutControl({ onLogout }: LogoutControlProps) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const inFlight = useRef(false)

  function close() {
    if (inFlight.current) return
    setOpen(false)
    setError(false)
  }

  async function confirm() {
    if (inFlight.current) return
    inFlight.current = true
    setPending(true)
    setError(false)
    try {
      await onLogout()
      setOpen(false)
    } catch {
      setError(true)
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="logout-link"
        onClick={() => setOpen(true)}
      >
        로그아웃
      </button>
      <Dialog
        open={open}
        title="로그아웃할까?"
        onClose={close}
        closeOnBackdrop={!pending}
        closeOnEscape={!pending}
      >
        <div className="logout-dialog">
          <p>
            모아는 여기서 기다리고 있을게
            <br />
            기록은 그대로 남아 있어
          </p>
          {error && <p role="alert">로그아웃하지 못했어. 다시 시도해 줘.</p>}
          <div className="logout-dialog__actions">
            <Button
              variant="secondary"
              onClick={close}
              disabled={pending}
              autoFocus
            >
              취소
            </Button>
            <Button onClick={() => void confirm()} loading={pending}>
              로그아웃
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  )
}
