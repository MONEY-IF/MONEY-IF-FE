import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import PlanEditor from '../src/pages/consult/plan/PlanEditor'
import type { PlanEntry } from '../src/pages/consult/plan/planDraft'

const SAMPLES: Record<string, PlanEntry> = {
  '고정지출 고치기': {
    direction: 'out',
    icon: 'subscription',
    name: '음악 구독',
    amount: 10_000,
    day: 25,
  },
  '고정 수입 고치기': {
    direction: 'in',
    icon: 'income',
    name: '알바비',
    amount: 700_000,
    day: 10,
  },
  '예정지출 고치기': {
    direction: 'out',
    icon: 'trip',
    name: '여행',
    amount: 300_000,
    date: '2026-12-20',
  },
}

function Preview() {
  const [open, setOpen] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [log, setLog] = useState('')
  const finish = (text: string) => {
    setLog(text)
    setOpen(null)
    setSaving(false)
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>수입·지출 추가 시트</h1>
      {['수입, 지출 추가', '예정지출 추가', ...Object.keys(SAMPLES)].map(
        (name) => (
          <p key={name}>
            <button type="button" onClick={() => setOpen(name)}>
              {name}
            </button>
          </p>
        ),
      )}
      <output>{log}</output>
      {open && (
        <PlanEditor
          entry={SAMPLES[open]}
          upcoming={open.startsWith('예정지출') || undefined}
          saving={saving}
          onSave={(entry) => {
            setSaving(true)
            setTimeout(() => finish(`저장: ${JSON.stringify(entry)}`), 1200)
          }}
          onDelete={() => finish(`지우기: ${open}`)}
          onClose={() => setOpen(null)}
        />
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
