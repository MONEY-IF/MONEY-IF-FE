import { useContext, type ComponentProps } from 'react'
import Button from '../../components/common/Button'
import BackButton from '../../components/screen/BackButton'
import Sheet from './Sheet'
import { SideContext } from './sideContext'
import SideForm from './SideForm'
import { transition } from './transition'

type WriteSheetProps = Omit<ComponentProps<typeof Sheet>, 'footer'> & {
  /** 아래 버튼 글 */
  label: string
  disabled?: boolean
  onSubmit: () => void
  /** 버튼을 눌러도 닫지 않는다 */
  stay?: boolean
}

/** 첫 판정에서 내 돈을 적는 시트. PC는 시트 대신 옆 칸이다 */
export default function WriteSheet({
  label,
  disabled,
  onSubmit,
  stay,
  ...sheet
}: WriteSheetProps) {
  const side = useContext(SideContext)
  const { tag, title, onBack, onClose, children } = sheet

  if (!side)
    return (
      <Sheet
        {...sheet}
        footer={(close) => (
          <Button
            fullWidth
            disabled={disabled}
            onClick={() => {
              onSubmit()
              if (!stay) close()
            }}
          >
            {label}
          </Button>
        )}
      />
    )

  return (
    <SideForm tag={tag} onClose={onBack ?? onClose}>
      {title && (
        <header className="consult-side__head">
          {onBack && <BackButton onClick={onBack} />}
          <h3>{title}</h3>
        </header>
      )}
      {children}
      <div className="consult-actions">
        <Button
          disabled={disabled}
          onClick={() => {
            if (stay) onSubmit()
            else
              transition('close', () => {
                onSubmit()
                onClose()
              })
          }}
        >
          {label}
        </Button>
      </div>
    </SideForm>
  )
}
