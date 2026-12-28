import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Dialog from '../src/components/dialog/Dialog'

function Preview() {
  const [kind, setKind] = useState<'savings' | 'settlement' | null>(null)
  const close = () => setKind(null)
  return (
    <main>
      <h1>팝업 동작 미리보기</h1>
      <p>저축 기록은 바깥을 눌러 닫고, 정산 전 확인은 닫히지 않습니다.</p>
      <button type="button" onClick={() => setKind('savings')}>
        저축 기록 예시
      </button>{' '}
      <button type="button" onClick={() => setKind('settlement')}>
        정산 확인 예시
      </button>
      <Dialog
        open={kind === 'savings'}
        title="저축 기록 예시"
        onClose={close}
        closeOnBackdrop
        variant="sheet"
        showClose
      >
        <p>바깥 클릭과 Escape로 닫을 수 있습니다.</p>
        <label>
          금액 <input inputMode="numeric" />
        </label>{' '}
        <button type="button" onClick={close}>
          닫기
        </button>
      </Dialog>
      <Dialog
        open={kind === 'settlement'}
        title="정산 확인 예시"
        onClose={close}
        closeOnEscape={false}
      >
        <p>바깥 클릭으로 닫히지 않습니다. 버튼을 선택해 주세요.</p>
        <button type="button" onClick={close}>
          확인
        </button>
      </Dialog>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
