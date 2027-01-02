# 모아 캐릭터

모아를 화면에 띄우고 동작을 바꾸는 컴포넌트입니다. 디자인 팀의 「모아 움직임」 샘플 엔진을 그대로 옮겨 썼습니다. 배경이 투명해서 어느 화면 위에든 올릴 수 있습니다.

```tsx
// src/pages/home/ 안의 파일에서 불러올 때
import Moa, { type MoaMotion } from '../../components/moa/Moa'

// 숨 쉬는 모아
<Moa stage="kid" />

// 지친 청소년 모아
<Moa stage="teen" condition="tired" />

// 동작 한 번 재생하고, 끝나면 비우기
const [motion, setMotion] = useState<MoaMotion>()

<Moa stage="adult" motion={motion} onMotionEnd={() => setMotion(undefined)} />
<Button onClick={() => setMotion('wr-cheer')}>만세</Button>
```

## props

| 이름 | 값 | 설명 |
| --- | --- | --- |
| `stage` | `'baby'` `'kid'` `'teen'` `'adult'` | 성장 단계입니다. 기본값은 `'adult'`이고, 바꾸면 그 단계의 숨쉬기로 돌아갑니다. |
| `condition` | `'healthy'` `'tired'` `'dirty'` | 상태(건강, 지침, 꼬질)입니다. 기본값은 `'healthy'`입니다. 세 상태가 같은 동작을 쓰고 모습만 다릅니다. 지침은 지친 눈과 처진 자세, 꼬질은 흙과 나뭇잎이 어떤 동작을 하든 이어집니다. 동작 중에 바꿔도 하던 동작은 끊기지 않습니다. |
| `motion` | 아래 동작 이름 | 바뀔 때마다 그 동작을 재생합니다. 비우면(`undefined`) 기본 동작으로 돌아갑니다. |
| `onMotionEnd` | `(motion) => void` | `motion`으로 넣은 동작이 끝났을 때 불립니다. 반복 동작은 끝나지 않습니다. 누른 반응이나 혼자 하는 동작이 끝난 것은 알리지 않습니다. |
| `lively` | `true` `false` | 켜면 가만히 있을 때 8초쯤마다 혼자 하품하거나 긁적입니다. 기본값은 `false`입니다. |
| `ref` | `MoaHandle` | 모아를 누르게 할 때 씁니다. 아래 「누르면 반응하기」를 봐 주세요. |
| `className` | 문자열 | 크기나 위치를 바꿀 때 씁니다. |

- 같은 동작을 다시 재생하려면 `onMotionEnd`에서 `motion`을 비운 뒤 다시 넣습니다. 값이 그대로면 바뀐 것이 없어서 재생하지 않습니다.
- 지금 단계에 없는 동작(예: 아기에게 `celebrate`)은 재생하지 않고 콘솔에 경고를 남깁니다.

## 동작

| 단계 | 동작 |
| --- | --- |
| 아기 `baby` | `b-idle` 기본 대기, `b-look` 두리번 탐험, `b-suck` 쪽쪽이 쪽쪽(반복), `b-crawl` 아장아장 걷기(반복), `b-play` 씰룩 폴짝, `b-roll` 까르르 웃기, `b-tap` 배 톡톡, `b-sleep` 새근새근 잠(반복), `b-wr-cheer` 기운 반짝 |
| 꼬마 `kid` | `k-idle` 기본 대기, `k-greet` 인사하기, `k-hero` 히어로 포즈, `k-run` 망토 달리기(반복), `k-fly` 슈퍼 점프, `k-badge` 방패 자랑, `k-try` 끙차 도전, `k-cheer` 해냈다!, `k-sleep` 잠자기(반복), `k-wr-cheer` 기운 반짝 |
| 청소년 `teen` | `s-idle` 기본 대기, `s-greet` 인사하기, `s-walk` 등교하기(반복), `s-write` 용돈 기입장 쓰기, `s-think` 계획 세우기, `s-raise` 저요! 손들기, `s-coin` 동전 톡 받기, `s-ribbon` 리본 고쳐 매기, `s-cheer` 목표 달성!, `s-sleep` 꾸벅꾸벅(반복), `s-wr-cheer` 기운 반짝 |
| 어른 `adult` | `idle` 기본 대기, `greet` 인사하기, `walk` 통통 걷기(반복), `jump` 점프, `hug` 도토리 꼭 안기, `collect` 도토리 줍기, `celebrate` 저축 성공!, `sleep` 잠자기(반복), `wake` 일어나기, `tail` 꼬리 살랑, `ears` 귀 쫑긋, `wr-cheer` 기운 반짝 |

- 목표 달성 만세는 네 단계 모두 기운 반짝(`b-wr-cheer`, `k-wr-cheer`, `s-wr-cheer`, `wr-cheer`)을 씁니다.
- 목록은 `Moa.tsx`의 `MOA_MOTIONS`에도 있습니다. 동작 이름은 자동완성됩니다.

## 누르면 반응하기

`ref`로 받은 `touch`에 누른 자리를 넘기면, 그 자리의 부위에 맞게 반응합니다. 모아를 덮는 투명한 버튼을 두고 부릅니다 (예: `src/pages/home/HomeMoa.tsx`).

```tsx
const moaRef = useRef<MoaHandle>(null)

<Moa ref={moaRef} stage="kid" lively />
<button
  aria-label="모아"
  onClick={(e) => moaRef.current?.touch({ x: e.clientX, y: e.clientY })}
/>
```

| 부위 | 반응 두 가지 (번갈아 합니다) |
| --- | --- |
| 머리 | 쓰담쓰담, 꾸벅 깜짝 |
| 볼 | 볼 콕, 긁적긁적 |
| 귀 | 귀 쫑긋 털기, 부르르 털기 |
| 배 | 배 꼬르륵, 한숨 푹 |
| 꼬리 | 꼬리 털기, 재채기 |
| 손 | 손 내밀기, 거품 목욕 |
| 발 | 발 간질간질, 털썩 |

- 1.6초 안에 다섯 번 누르면 기운 반짝을 합니다. 움직임일 뿐이고 모아 상태는 바뀌지 않습니다.
- 모아 밖을 누르면 반응하지 않습니다.
- 자리 없이 `touch()`로 부르면 아무 부위나 하나 고릅니다. 키보드로 눌렀을 때 씁니다.
- `motion`을 넣어 둔 동안에는 눌러도 반응하지 않습니다.

## 그림 파일

모아 그림은 이 저장소에 올리지 않습니다 (`src/assets/moa/.gitignore`). 담당자(욱)에게 받은 파츠 그림을 `src/assets/moa/`에 넣으면 모아가 보입니다. 쓰는 그림은 34장이고, 전에 받은 35장이 있으면 새로 받지 않아도 됩니다.

- 그림이 한 장이라도 없으면 모아 자리가 빈 칸으로 보이고, 개발 중에는 콘솔에 안내가 나옵니다. 빌드는 그대로 됩니다.
- 그림이 없거나 불러오다 실패해도 `onMotionEnd`는 불립니다. 그래서 모아 동작이 끝나기를 기다리는 화면도 멈추지 않습니다.

## 크기

- 감싸는 칸의 너비를 채우고, 높이는 가로 1420 : 세로 1600 비율로 정해집니다. 크기는 감싸는 칸이나 `className`으로 조절합니다.
- 모아는 칸 아래쪽 바닥에 서 있습니다. 어릴수록 작게 그려집니다.

## 알아둘 점

- 모아 하나가 WebGL 캔버스 하나를 씁니다. 브라우저마다 동시에 쓸 수 있는 수가 정해져 있어서, 한 화면에 여러 마리를 띄우지 않습니다.
- WebGL을 쓸 수 없는 브라우저에서는 모아가 그려지지 않습니다.
- 기기에서 '동작 줄이기'를 켜면 숨쉬기는 멈춰 있고 혼자 움직이지도 않습니다. `motion`으로 넣은 동작과 누른 반응은 재생합니다.
- 화면에서 사라지면 애니메이션과 그래픽 메모리를 스스로 정리합니다.

## 미리보기

`pnpm dev`를 켜고 `/examples/moa-preview.html`을 엽니다. 단계와 동작을 버튼으로 바꿔볼 수 있고, 주소로 처음 상태를 고를 수도 있습니다 (예: `/examples/moa-preview.html?stage=kid&motion=k-cheer`). 개발용 페이지라 실제 앱에는 들어가지 않습니다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `Moa.tsx` | 컴포넌트와 동작 목록 |
| `moaEngine.js` | 움직임 엔진 (샘플 원본에서 연습장 화면만 뺐습니다. 바꾼 곳은 파일 맨 위에 적었습니다) |
| `moaEngine.d.ts` | 엔진 사용법 (TypeScript용) |
| `moaArt.ts` | 파츠 그림 34장이 놓이는 자리 |
| `../../assets/moa/` | 파츠 그림 파일 (저장소에는 없음) |
| `examples/moa-preview.html`, `.tsx` | 미리보기 페이지 (저장소 맨 바깥 `examples/` 폴더) |

디자인 팀이 새 버전을 주면 `moaEngine.js`의 원본 부분과 그림을 바꿔 끼웁니다.

## 아직 없는 것

- 배포할 때 그림을 넣는 방법
- 도토리 항아리 채우기 동작
- 눈으로 따라보기 (원본에는 있지만 아직 넣지 않았습니다)
- 서버의 모아 상태(성장 단계, 하트)와 연결
