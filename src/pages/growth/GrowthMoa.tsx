import type { MoaGrowth } from '../home/homeMock'
import './GrowthMoa.css'

// 모아 그림은 저장소에 없다 (src/assets/moa-still/.gitignore). 파일이 없으면 아무것도 그리지 않는다
const moaImages = import.meta.glob<string>(
  '../../assets/moa-still/growth-*.png',
  { eager: true, import: 'default' },
)

/** 제목 오른쪽에 서 있는 모아. 성장 단계마다 크기가 다르다 */
function GrowthMoa({ stage }: { stage: MoaGrowth['stage'] }) {
  const image = moaImages[`../../assets/moa-still/growth-${stage}.png`]
  return (
    image && (
      <img className={`growth-moa growth-moa--${stage}`} src={image} alt="" />
    )
  )
}

export default GrowthMoa
