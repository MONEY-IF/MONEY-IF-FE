import { useState } from 'react'
import SavingsRecordDialog, {
  type RewardPreview,
} from '../../components/savings/SavingsRecordDialog'
import SavingsCompleteDialog, {
  type SavingsResult,
} from '../../components/savings/SavingsCompleteDialog'
import HomePage, { type HomeLink } from './HomePage'
import type { HomeData } from './homeMock'
import { toast } from '../../components/toast/toast'
import { savingsProgress } from '../../utils/savings'

type RecordInput = { amount: string; date: string }
type Props = {
  data: HomeData
  periodStartDate: string
  periodEndDate: string
  today: string
  onOpen: (to: HomeLink) => void
  /** 서버 응답에 기록 ID, 갱신된 목표 및 실제 지급 보상을 담는다. */
  saveRecord: (
    record: RecordInput,
  ) => Promise<{ id: string; result: SavingsResult; guideRewardAcorn: number }>
  /** 취소 성공 후 호출자가 홈 데이터를 다시 조회한다. */
  undoRecord: (id: string) => Promise<void>
  previewReward?: (record: RecordInput) => Promise<RewardPreview>
  checkDuplicate: (record: RecordInput) => Promise<boolean>
}

/** 홈의 record 이벤트와 저축 기록/완료 흐름을 연결한다. */
export default function HomeWithSavings({
  data,
  periodStartDate,
  periodEndDate,
  today,
  onOpen,
  saveRecord,
  undoRecord,
  previewReward,
  checkDuplicate,
}: Props) {
  const [draft, setDraft] = useState<RecordInput | null>(null)
  const [pendingGuideReward, setPendingGuideReward] = useState(0)
  const [completed, setCompleted] = useState<{
    id: string
    result: SavingsResult
    input: RecordInput
    guideRewardAcorn: number
  } | null>(null)
  return (
    <>
      <HomePage
        data={data}
        onOpen={(link) => {
          if (link === 'record' && data.goal)
            setDraft({ amount: '', date: today })
          else onOpen(link)
        }}
      />
      {draft && data.goal && (
        <SavingsRecordDialog
          open
          onClose={() => {
            setDraft(null)
            if (pendingGuideReward > 0)
              toast.reward(pendingGuideReward, '시작 가이드 완료')
            setPendingGuideReward(0)
          }}
          initialAmount={draft.amount}
          initialDate={draft.date}
          periodStartDate={periodStartDate}
          periodEndDate={periodEndDate}
          today={today}
          savedAmount={data.goal.saved}
          goalAmount={data.goal.goal}
          previewReward={previewReward}
          checkDuplicate={checkDuplicate}
          onSave={async (input) => {
            const saved = await saveRecord(input)
            setDraft(null)
            setCompleted({
              ...saved,
              guideRewardAcorn: saved.guideRewardAcorn + pendingGuideReward,
              input,
            })
            setPendingGuideReward(0)
          }}
        />
      )}
      {completed && (
        <SavingsCompleteDialog
          result={completed.result}
          onClose={() => {
            const { rewardedAcorns, savedAmount, goalAmount } = completed.result
            const milestone =
              Math.floor(savingsProgress(savedAmount, goalAmount) / 25) * 25
            setCompleted(null)
            if (rewardedAcorns > 0 && milestone > 0)
              toast.reward(rewardedAcorns, `목표 ${milestone}% 달성`)
            if (completed.guideRewardAcorn > 0)
              toast.reward(completed.guideRewardAcorn, '시작 가이드 완료')
          }}
          onUndo={async () => {
            if (!completed) return
            await undoRecord(completed.id)
            setPendingGuideReward(completed.guideRewardAcorn)
            setDraft(completed.input)
            setCompleted(null)
          }}
        />
      )}
    </>
  )
}
