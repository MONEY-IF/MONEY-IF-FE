import { useEffect, useRef, useState } from 'react'
import Chevron from '../Chevron'
import { PLAN_ICONS, planIconImage, type PlanIcon } from './planIcons'

type IconButtonProps = {
  icon: PlanIcon
  selected: boolean
  onSelect: (icon: PlanIcon) => void
}

export function IconButton({ icon, selected, onSelect }: IconButtonProps) {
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
export function IconStrip({ icons, value, onChange }: IconStripProps) {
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
        disabled={seen.start < 0.01}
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
        disabled={seen.start + seen.size > 0.99}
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
