import { useEffect, useRef, useState } from 'react'
import Chevron from '../Chevron'
import {
  ALL_ICONS,
  PLAN_ICONS,
  planIconImage,
  type PlanIcon,
} from './planIcons'

type IconButtonProps = {
  icon: PlanIcon
  selected: boolean
  onSelect: (icon: PlanIcon) => void
}

function IconButton({ icon, selected, onSelect }: IconButtonProps) {
  return (
    <button
      type="button"
      className="plan-icon"
      aria-pressed={selected}
      onClick={() => onSelect(icon)}
    >
      <span>
        <img src={planIconImage(icon)} alt="" />
        {selected && (
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="9" fill="#e5701e" stroke="#fff" />
            <path
              d="M6.2 10.2L8.9 12.8L13.8 7.6"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {PLAN_ICONS[icon]}
    </button>
  )
}

type IconStripProps = {
  icons: PlanIcon[]
  value: PlanIcon | null
  onChange: (icon: PlanIcon) => void
}

/** 옆으로 넘기는 아이콘 줄. 양옆 화살표와 아래 막대로 넘길 수 있다는 걸 보여준다 */
function IconStrip({ icons, value, onChange }: IconStripProps) {
  const ref = useRef<HTMLDivElement>(null)
  /** 전체 너비를 1로 봤을 때 지금 보이는 자리 */
  const [seen, setSeen] = useState({ start: 0, size: 1 })

  const measure = () => {
    const strip = ref.current
    // 시트가 닫히는 중에 스크롤이 끝나면 이미 사라졌을 수 있다
    if (!strip) return
    setSeen({
      start: strip.scrollLeft / strip.scrollWidth,
      size: strip.clientWidth / strip.scrollWidth,
    })
  }

  // 고른 아이콘이 보이는 자리에서 시작하고, 화면 너비가 바뀌면 다시 잰다
  useEffect(() => {
    const strip = ref.current!
    const picked = strip.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (picked && picked.offsetLeft + picked.offsetWidth > strip.clientWidth)
      strip.scrollLeft = strip.scrollWidth
    const observer = new ResizeObserver(measure)
    observer.observe(strip)
    return () => observer.disconnect()
  }, [])

  const move = (direction: 1 | -1) =>
    ref.current!.scrollBy({
      left: direction * ref.current!.clientWidth,
      behavior: 'smooth',
    })

  return (
    <div className="plan-strip">
      <button
        type="button"
        className="plan-strip__arrow"
        aria-label="이전 아이콘"
        // disabled로 막으면 포커스가 빠져서 Esc로 닫을 수 없다
        aria-disabled={seen.start < 0.01}
        onClick={() => move(-1)}
      >
        <Chevron />
      </button>
      <div ref={ref} className="plan-strip__icons" onScroll={measure}>
        {icons.map((icon) => (
          <IconButton
            key={icon}
            icon={icon}
            selected={icon === value}
            onSelect={onChange}
          />
        ))}
      </div>
      <button
        type="button"
        className="plan-strip__arrow"
        aria-label="다음 아이콘"
        aria-disabled={seen.start + seen.size > 0.99}
        onClick={() => move(1)}
      >
        <Chevron />
      </button>
      <div className="plan-strip__bar" aria-hidden="true">
        <i
          style={{
            width: `${seen.size * 100}%`,
            marginLeft: `${seen.start * 100}%`,
          }}
        />
      </div>
    </div>
  )
}

type CommonIconsProps = IconStripProps & {
  disabled?: boolean
  /** [전체보기]를 눌렀을 때 */
  onOpenAll: () => void
}

/** 자주 쓰는 아이콘 */
export function CommonIcons({
  disabled,
  onOpenAll,
  ...strip
}: CommonIconsProps) {
  return (
    <div className="plan-icons">
      <div className="plan-tabs plan-tabs--small">
        <button type="button" aria-pressed>
          자주 써요
        </button>
        <button
          type="button"
          aria-pressed={false}
          disabled={disabled}
          onClick={onOpenAll}
        >
          전체보기
        </button>
      </div>
      <IconStrip {...strip} />
    </div>
  )
}

type AllIconsProps = {
  value: PlanIcon | null
  onBack: () => void
  onPick: (icon: PlanIcon) => void
}

/** 아이콘 전체보기. 아래 버튼을 눌러야 정해진다 */
export function AllIcons({ value, onBack, onPick }: AllIconsProps) {
  const [picked, setPicked] = useState(value)
  return (
    <div className="plan-editor">
      <div className="plan-icons plan-icons--all">
        <div className="plan-tabs plan-tabs--small">
          <button type="button" aria-pressed={false} autoFocus onClick={onBack}>
            자주 써요
          </button>
          <button type="button" aria-pressed>
            전체보기
          </button>
        </div>
        <span className="plan-icons__count">{ALL_ICONS.length}개</span>
        <div className="plan-icons__grid">
          {ALL_ICONS.map((option) => (
            <IconButton
              key={option}
              icon={option}
              selected={option === picked}
              onSelect={setPicked}
            />
          ))}
        </div>
      </div>
      <div className="plan-foot">
        <button
          type="button"
          className="plan-submit"
          disabled={!picked}
          onClick={() => picked && onPick(picked)}
        >
          이 아이콘으로 할래
        </button>
      </div>
    </div>
  )
}
