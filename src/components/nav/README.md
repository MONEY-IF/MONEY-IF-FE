# 메뉴

모든 화면에 들어가는 주 메뉴입니다. 모바일은 화면 아래 하단 탭, 화면 폭 1024px부터는 상단 바와 왼쪽 메뉴로 바뀝니다. 둘 다 Figma 시안대로입니다.

```tsx
// src/pages/ 안의 파일에서 불러올 때
import NavMenu, { type NavTab } from '../../components/nav/NavMenu'

const [tab, setTab] = useState<NavTab>('home')

<main className="nav-offset">...화면 내용...</main>
<NavMenu current={tab} onSelect={setTab} onRecord={openSavingsRecord} />
```

## props

| 이름 | 값 | 설명 |
| --- | --- | --- |
| `current` | `'home'` `'consult'` `'decorate'` `'me'` | 지금 있는 탭입니다. 강조되고, 화면 읽기 프로그램에도 지금 탭으로 알려집니다 (`aria-current`). |
| `onSelect` | `(tab) => void` | 탭을 눌렀을 때 불립니다. |
| `onRecord` | `() => void` | [저축 기록] 버튼을 눌렀을 때 불립니다. |
| `hidden` | `boolean` | 메뉴를 숨깁니다. 온보딩과 첫 판정 진행 중에 씁니다. |
| `info` | `NavInfo` | PC에서만 쓰는 값입니다 (이름, 로그인 방법, 도토리, 하트, 새 알림·편지·미션 수, 다음 저축일). 없으면 그 부분만 빠지고 메뉴는 그대로 나옵니다. |
| `onOpen` | `(to: NavLink) => void` | PC에서 탭이 아닌 것(알림, 편지, 미션, 로그아웃, 저축일 바꾸기, 도토리)을 눌렀을 때 불립니다. |

- 탭 순서와 이름은 `NavMenu.tsx`의 `NAV_TABS` 한 곳에 있습니다. 기준은 노션 기능 목록 COM-01과 화면설계서 PC 2-0입니다 (모아의 집 / 소비 상담 / 꾸미기 / 내 정보).
- 지금은 탭을 눌러도 페이지가 바뀌지 않고 `onSelect`만 불립니다. 페이지 이동 도구가 정해지면 이동을 연결합니다.

## 화면 내용이 가려지지 않게 하기

메뉴는 화면에 떠 있어서, 화면 내용을 감싸는 칸에 `nav-offset` 클래스를 붙여야 가려지지 않습니다. 모바일에서는 아래에 메뉴 높이만큼, PC에서는 왼쪽에 메뉴 너비만큼 여백을 둡니다. 메뉴를 숨긴 화면에서는 붙이지 않습니다.

메뉴 크기는 CSS 변수 `--nav-bar-height`(모바일), `--nav-side-width`(PC, 펼침 264px / 접힘 124px), `--nav-top-height`(PC 상단 바 64px, 모바일은 0)에 있습니다.

화면 높이를 꽉 채우는 칸은 `100dvh`가 아니라 `calc(100dvh - var(--nav-top-height, 0px))`로 적습니다. 그냥 `100dvh`로 적으면 PC에서 상단 바 높이만큼 스크롤이 생깁니다.

## PC 메뉴 접기

창 폭이 1280px 이상이면 펼치고, 1024~1279px이면 접어 둡니다. 접기 버튼으로 바꿀 수 있고, 고른 상태는 넓은 창과 좁은 창을 따로 기억합니다 (`useNavFold.ts`). 접으면 아이콘만 보이고, 마우스를 올리거나 키보드로 옮기면 이름이 나옵니다.

PC의 [저축 기록하기] 버튼은 시안대로 홈에서만 보입니다.

## 알아둘 점

- 모바일에서 고르지 않은 탭은 아이콘만 보입니다. 아이콘은 `src/assets/nav`에 있습니다. 화면 읽기 프로그램은 전체 이름을 읽습니다.
- 키보드: Tab으로 탭 사이를 옮기고 Enter나 Space로 고릅니다.
- 휴대폰 아래쪽 홈 바 자리는 `env(safe-area-inset-bottom)`만큼 비워둡니다. 웹앱을 전체 화면으로 띄우려면 `index.html`의 viewport에 `viewport-fit=cover`가 있어야 이 값이 적용됩니다.

## 미리보기

`pnpm dev`를 켜고 `/examples/nav-preview.html`을 엽니다. 탭과 [저축 기록]을 눌러보고, 메뉴 숨기기와 PC 미션 넣기를 바꿔볼 수 있습니다. 창 폭을 1024px 위아래로 바꾸면 배치가 바뀝니다.

## 아직 없는 것

- 알림, 편지, 미션, 로그아웃, 저축일 바꾸기의 실제 이동 (그 화면들이 생기면 `onOpen`에서 연결합니다)
- 소비 상담 화면의 `info` (서버 연결 뒤에 넣습니다)
