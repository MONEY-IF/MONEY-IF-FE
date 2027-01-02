import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { onLoginExpired } from '../../api/client'
import Button from '../../components/common/Button'
import Dialog from '../../components/dialog/Dialog'
import '../../components/dialog/ConfirmDialog.css'
import { transition } from '../consult/transition'

/** 쓰는 중에 로그인이 풀리면 뜨는 팝업. 다시 로그인하면 보던 화면으로 돌아간다 */
export default function ExpiredDialog() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => onLoginExpired(() => setOpen(true)), [])

  const goLogin = () => {
    setOpen(false)
    transition('open', () =>
      navigate('/login', {
        replace: true,
        state: { expired: true, from: pathname + search },
      }),
    )
  }

  return (
    <Dialog
      open={open}
      title="로그인이 만료됐어"
      closeOnEscape={false}
      onClose={goLogin}
    >
      <div className="confirm-dialog">
        <p>다시 로그인하면 이어서 할 수 있어</p>
        <div className="confirm-dialog__actions">
          <Button className="confirm-dialog__confirm" onClick={goLogin}>
            로그인하기
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
