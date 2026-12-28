import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Dialog from '../src/components/dialog/Dialog'
import './dialog-preview.css'

function Preview() {
  const [kind, setKind] = useState<'savings' | 'settlement' | null>(null)
  const close = () => setKind(null)
  return (
    <main>
      <span className="eyebrow">MONEY:IF · COMPONENT PREVIEW</span>
      <h1>공통 팝업 미리보기</h1>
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
        <p className="preview-label">얼마를 저축했어?</p>
        <label className="preview-input">
          <span className="sr-only">금액</span>
          <input inputMode="numeric" placeholder="눌러서 적기" />
          <span>오늘 ▾</span>
        </label>
        <button className="preview-primary" type="button" onClick={close}>
          확인
        </button>
      </Dialog>
      <Dialog
        open={kind === 'settlement'}
        title="정산 확인 예시"
        onClose={close}
        closeOnEscape={false}
      >
        <p className="preview-message">지난 저축 기록을 확인해 줘!</p>
        <button className="preview-primary" type="button" onClick={close}>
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
