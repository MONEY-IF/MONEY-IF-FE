# 메뉴

모든 화면에 들어가는 주 메뉴입니다. 모바일은 화면 아래 하단 탭, 화면 폭 1024px부터는 왼쪽 메뉴로 바뀝니다. 모바일은 Figma 시안대로이고, PC 왼쪽 메뉴는 아직 와이어프레임 수준의 임시 값입니다.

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
| `side` | 내용 | PC 왼쪽 메뉴에서 탭과 [저축 기록하기] 사이에 넣을 내용입니다 (예: 레벨 카드). 모바일에서는 보이지 않습니다. |

- 탭 순서와 이름은 `NavMenu.tsx`의 `NAV_TABS` 한 곳에 있습니다. 기준은 노션 기능 목록 COM-01과 화면설계서 PC 2-0입니다 (모아의 집 / 소비 상담 / 꾸미기 / 내 정보).
- 지금은 탭을 눌러도 페이지가 바뀌지 않고 `onSelect`만 불립니다. 페이지 이동 도구가 정해지면 이동을 연결합니다.

## 화면 내용이 가려지지 않게 하기

메뉴는 화면에 떠 있어서, 화면 내용을 감싸는 칸에 `nav-offset` 클래스를 붙여야 가려지지 않습니다. 모바일에서는 아래에 메뉴 높이만큼, PC에서는 왼쪽에 메뉴 너비만큼 여백을 둡니다. 메뉴를 숨긴 화면에서는 붙이지 않습니다.

메뉴 크기는 CSS 변수 `--nav-bar-height`(모바일, 90px)와 `--nav-side-width`(PC, 240px)에 있습니다.

## 알아둘 점

- 모바일에서 고르지 않은 탭은 아이콘만 보입니다. 아이콘은 `src/assets/nav`에 있습니다. 화면 읽기 프로그램은 전체 이름을 읽습니다.
- 키보드: Tab으로 탭 사이를 옮기고 Enter나 Space로 고릅니다.
- 휴대폰 아래쪽 홈 바 자리는 `env(safe-area-inset-bottom)`만큼 비워둡니다. 웹앱을 전체 화면으로 띄우려면 `index.html`의 viewport에 `viewport-fit=cover`가 있어야 이 값이 적용됩니다.
- PC 메뉴의 색은 `NavMenu.css` 위쪽의 CSS 변수에 모아 두었습니다. 디자인이 확정되면 값만 바꾸고, 공통 변수 파일이 생기면 그쪽으로 옮깁니다.

## 미리보기

`pnpm dev`를 켜고 `/examples/nav-preview.html`을 엽니다. 탭과 [저축 기록]을 눌러보고, 메뉴 숨기기와 PC 카드 자리를 바꿔볼 수 있습니다. 창 폭을 1024px 위아래로 바꾸면 배치가 바뀝니다.

## 아직 없는 것

- 실제 페이지 이동 (페이지 이동 도구 결정 후)
- PC 왼쪽 메뉴의 아이콘, 최종 색과 모양 (디자인 확정 후)
- PC 왼쪽 메뉴의 레벨 카드, 이번 주 기록 같은 내용 (어느 화면에서 보일지 정해지면 `side`로 넣습니다)
