import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/dialog/ConfirmDialog'
import { transition } from '../consult/transition'
import { loginWithKakao } from './authMock'

/** 「카카오로 시작하기」 버튼. 로그인하면 홈으로 가고, 못 하면 팝업으로 알린다 */
function KakaoButton({ className }: { className: string }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  // 보내는 동안 꺼진 버튼은 포커스를 잃는다. 팝업이 열리기 전에 되돌려야 닫은 뒤 여기로 돌아온다
  useLayoutEffect(() => {
    if (failed) button.current?.focus()
  }, [failed])

  const start = async () => {
    setFailed(false)
    setLoading(true)
    const ok = await loginWithKakao()
    if (!button.current) return // 기다리는 동안 다른 화면으로 나갔다
    setLoading(false)
    if (ok) transition('open', () => navigate('/', { replace: true }))
    else setFailed(true)
  }

  return (
    <>
      <Button
        ref={button}
        className={className}
        loading={loading}
        onClick={start}
      >
        {!loading && (
          <svg width="21" height="18.4" viewBox="0 0 20.8 18.4" aria-hidden>
            <path
              fill="currentColor"
              d="M10.4 0C4.6 0 0 3.6 0 8C0 10.9 2 13.4 4.9 14.8L3.9 18.4L8.1 15.7C8.8 15.8 9.6 15.9 10.4 15.9C16.2 15.9 20.8 12.3 20.8 7.9C20.8 3.5 16.2 0 10.4 0Z"
            />
          </svg>
        )}
        카카오로 시작하기
      </Button>
      <ConfirmDialog
        open={failed}
        title="카카오 로그인에 실패했어"
        detail="창을 닫았거나 연결이 끊긴 것 같아"
        cancel="닫기"
        onCancel={() => setFailed(false)}
        confirm="다시 시도"
        onConfirm={start}
      />
    </>
  )
}

export default KakaoButton
