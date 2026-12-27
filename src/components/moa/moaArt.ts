// 모아 파츠 그림과 놓이는 자리.
// 디자인 팀의 모아 움직임 샘플(HTML) 속 MOA_ART를 그대로 옮겼다.
// 네 단계 모두 같은 파츠를 쓰고, 단계별 크기와 비율은 움직임 엔진이 정한다.
// 그림자는 그림에 들어 있지 않다.

type Box = readonly [x: number, y: number, width: number, height: number]

// 파츠 이름: [x, y, 가로, 세로]
const BOXES = {
  tail: [627, 362, 627, 801], // 꼬리
  earL: [141, 84, 358, 365], // 왼쪽 귀
  earR: [486, 96, 334, 371], // 오른쪽 귀
  head: [27, 226, 895, 688], // 머리
  body: [200, 787, 536, 378], // 몸통
  footL: [254, 1080, 205, 116], // 왼발
  footR: [499, 1083, 201, 109], // 오른발
  handL: [166, 813, 202, 194], // 왼손
  handR: [546, 819, 212, 196], // 오른손
  nut: [302, 677, 328, 376], // 도토리
  eyeL: [313, 494, 115, 157], // 왼눈
  eyeR: [537, 498, 115, 160], // 오른눈
  pac: [346, 849, 269, 145], // 아기 쪽쪽이
  ring: [395, 929, 171, 143], // 아기 쪽쪽이 고리
  cape: [159, 820, 942, 360], // 꼬마 망토
  collar: [228, 851, 486, 164], // 꼬마 망토 깃
  badge: [370, 921, 201, 203], // 꼬마 방패
  mitt: [369, 679, 204, 307], // 팔 (손이 몸에서 멀어질 때 이어지는 털 팔, 양쪽 같이 씀)
  band: [232, 879, 477, 83], // 청소년 리본 목띠
  bowT: [386, 949, 169, 134], // 청소년 리본 꼬리
  bow: [322, 882, 296, 132], // 청소년 리본
  note: [337, 915, 266, 206], // 청소년 용돈 기입장
  pen: [448, 750, 45, 261], // 청소년 연필
  coin: [381, 871, 179, 179], // 청소년 동전
  // 꼬질 상태일 때 위에 덧그리는 얼룩
  d_head: [30, 230, 887, 678],
  d_body: [202, 791, 529, 369],
  d_tail: [633, 370, 618, 786],
  d_handL: [167, 816, 197, 187],
  d_handR: [549, 825, 203, 186],
  d_mitt: [375, 686, 193, 296],
  d_footL: [257, 1085, 201, 106],
  d_footR: [501, 1089, 192, 99],
  d_cape: [162, 827, 935, 346],
  mess: [73, 162, 779, 291], // 꼬질: 삐친 털
  leaf: [523, 247, 191, 97], // 꼬질: 머리에 붙은 나뭇잎
} as const satisfies Record<string, Box>

export type MoaPartName = keyof typeof BOXES

const urls = import.meta.glob<string>('../../assets/moa/*.webp', {
  eager: true,
  import: 'default',
})

const names = Object.keys(BOXES) as MoaPartName[]
const urlOf = (name: MoaPartName) => urls[`../../assets/moa/${name}.webp`]

/** 저장소에 올리지 않은 그림 중 이 컴퓨터에 없는 것 */
export const missingParts = names.filter((name) => !urlOf(name))

// 엔진이 읽는 모양: 이름 → [x, y, 가로, 세로, 그림 주소]
// 하나라도 없으면 비워 둔다. 엔진은 그리지 않고 시간만 흐르게 한다.
export const MOA_ART: Partial<
  Record<MoaPartName, readonly [...Box, url: string]>
> = {}
if (missingParts.length === 0)
  for (const name of names) MOA_ART[name] = [...BOXES[name], urlOf(name)]
