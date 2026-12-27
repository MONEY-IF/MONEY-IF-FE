# 말풍선

꼬리가 아래로 달린 말풍선입니다. 모아가 하는 말과 누를 수 있는 안내, 두 가지 모양이 있습니다.

```tsx
// src/pages/ 안의 파일에서 불러올 때
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'

// 모아가 하는 말 (누를 수 없음)
<SpeechBubble text={'오늘도 도토리를\n모으러 왔구나!'} />

// 누를 수 있는 안내
<SpeechBubble text="사고 싶은 게 생겼어?" onClick={goToConsult} />
```

## props

| 이름 | 값 | 설명 |
| --- | --- | --- |
| `text` | 글 | 보여줄 글입니다. 줄을 바꾸려면 `\n`을 넣습니다. 너비는 글 길이에 맞춰 늘어납니다. |
| `visible` | `boolean` | `false`면 살짝 내려가며 사라집니다. 기본은 `true`입니다. |
| `onClick` | `() => void` | 넣으면 누를 수 있는 안내 모양이 됩니다. |

- 놓을 자리는 부르는 쪽에서 정합니다.
- 모아의 말은 반말로 짧게 씁니다. 소비를 평가하거나 탓하는 말은 쓰지 않습니다 (기능명세서 COM-05).
