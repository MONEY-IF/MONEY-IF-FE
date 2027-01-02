// 모아 움직임 엔진
// 디자인 팀의 「모아 움직임」 샘플 HTML 속 스크립트를 옮겼다.
// 움직임 계산과 그리기는 원본 그대로 두고, 아래만 바꿨다. 새 버전이 오면 같은 방식으로 바꿔 끼운다.
//  1. 연습장 화면(버튼, 재생 막대, 이름표, 배경 고르기, 관절 표시, 나란히 보기)과
//     눈 따라보기를 뺐다. 누르기와 혼자 하는 동작은 화면에서 touch()와 setLively()로 쓴다
//  2. 전역 window.MoA 대신 createMoaEngine()으로 만들고, destroy()로 정리한다
//  3. 그림은 moaArt.ts에서 받는다
//  4. 배경은 투명하다 (캔버스 3장을 stage 안에 겹쳐 넣는다)
//  5. 그림이 없거나 불러오지 못하면 그리지 않고 시간만 흐르게 한다 (동작이 끝났다는 신호는 그대로 온다)

export function createMoaEngine(stageEl, art) {
  const A = { ...art }
  const layer = () => {
    const c = document.createElement('canvas')
    c.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;display:block'
    stageEl.appendChild(c)
    return c
  }
  const backC = layer(),
    gc = layer(),
    fxC = layer()

  // ---------- 아래부터 원본 ----------
  const M = {
    idle: ['기본 대기', 4, 1],
    greet: ['인사하기', 2.8],
    walk: ['통통 걷기', 2.4, 1],
    jump: ['점프', 1.8],
    hug: ['도토리 꼭 안기', 2.8],
    collect: ['도토리 줍기', 4],
    celebrate: ['저축 성공!', 3.4],
    tired: ['지친 하루', 4, 1],
    dirty: ['몸 부르르', 4, 1],
    sleep: ['잠자기', 4, 1],
    wake: ['일어나기', 2.6],
    tail: ['꼬리 살랑', 2.8],
    ears: ['귀 쫑긋', 2.1],
  }
  // 표정: 세 버전 공통
  const F = {
    base: ['기본', 4, 1],
    happy: ['행복', 3, 1],
    excited: ['신남', 2.52, 1],
    wink: ['윙크', 2.4, 1],
    surprise: ['놀람', 2.6],
    curious: ['궁금', 2.8, 1],
    focus: ['집중', 3, 1],
    sleepy: ['졸림', 4, 1],
    tired: ['지침', 4, 1],
    sad: ['시무룩', 4, 1],
    teary: ['울먹', 4, 1],
    squint: ['질끈', 2.4, 1],
    dizzy: ['어질어질', 4, 1],
    smile: ['헤헤', 3, 1],
    hope: ['기대', 3, 1],
  }
  // 꼬질 모아에서 온 행동(wr-). 모든 버전이 똑같이 씀
  const C = {
    idle: ['축 처진 기본', 4, 1],
    sigh: ['한숨 푹', 3.4],
    sneeze: ['재채기', 3],
    yawn: ['하품', 3.4],
    scratch: ['긁적긁적', 2.8],
    shake: ['부르르 털기', 3.4],
    nod: ['꾸벅 깜짝', 4],
    flop: ['털썩', 3],
    cry: ['훌쩍훌쩍', 3.2, 1],
    wash: ['거품 목욕', 3.6],
    pat: ['머리 쓰담쓰담', 3.2],
    cheek: ['볼 콕', 2.4],
    ear: ['귀 쫑긋 털기', 2.2],
    belly: ['배 꼬르륵', 2.8],
    tail: ['꼬리 털기', 2.6],
    hand: ['손 내밀기', 3.2],
    foot: ['발 간질간질', 2.4],
    cheer: ['기운 반짝', 4.2],
  }
  // 1단계 아기 모아
  const B = {
    'b-idle': ['기본 대기', 4, 1],
    'b-look': ['두리번 탐험', 4.4],
    'b-suck': ['쪽쪽이 쪽쪽', 2.4, 1],
    'b-crawl': ['아장아장 걷기', 2.4, 1],
    'b-play': ['씰룩 폴짝', 3.4],
    'b-roll': ['까르르 웃기', 2.8],
    'b-tap': ['배 톡톡', 2.8],
    'b-tired': ['지쳐서 칭얼', 4, 1],
    'b-dirty': ['꼼지락 헤헤', 4, 1],
    'b-sleep': ['새근새근 잠', 4, 1],
  }
  // 2단계 꼬마 모아
  const K = {
    'k-idle': ['기본 대기', 4, 1],
    'k-greet': ['인사하기', 2.8],
    'k-hero': ['히어로 포즈', 3.4],
    'k-run': ['망토 달리기', 2.4, 1],
    'k-fly': ['슈퍼 점프', 3],
    'k-badge': ['방패 자랑', 3.2],
    'k-try': ['끙차 도전', 3.6],
    'k-cheer': ['해냈다!', 3.4],
    'k-tired': ['헥헥 지침', 4, 1],
    'k-dirty': ['머리 긁적', 4, 1],
    'k-sleep': ['잠자기', 4, 1],
  }
  // 3단계 청소년 모아
  const T = {
    's-idle': ['기본 대기', 4, 1],
    's-greet': ['인사하기', 2.8],
    's-walk': ['등교하기', 2.4, 1],
    's-write': ['용돈 기입장 쓰기', 4.8],
    's-think': ['계획 세우기', 3.8],
    's-raise': ['저요! 손들기', 3],
    's-coin': ['동전 톡 받기', 3.4],
    's-ribbon': ['리본 고쳐 매기', 3],
    's-cheer': ['목표 달성!', 3.4],
    's-tired': ['공부하다 지침', 4, 1],
    's-dirty': ['내 모습 살피기', 4, 1],
    's-sleep': ['꾸벅꾸벅', 4, 1],
  }
  const ALL = { ...M, ...B, ...K, ...T }
  for (const k in F) {
    ALL['face-' + k] = F[k]
    ALL['b-face-' + k] = ALL['k-face-' + k] = ALL['s-face-' + k] = F[k]
  }
  for (const p of ['b-', 'k-', 's-', ''])
    for (const k in C) ALL[p + 'wr-' + k] = C[k]
  const sgOf = (id) => (id[1] === '-' ? id[0] : 'a') // b 아기, k 꼬마, a 어른
  // 단계별 비율. 파츠는 모두 기본형 모아 것을 그대로 쓰고 크기와 위치만 다름
  const CF = {
    b: {
      name: '아기 모아',
      u: 0.84,
      cx: 85,
      fx: 165,
      HD: 78,
      hx: 0.92,
      hy: 0.94,
      Lx: 300,
      Rx: 640,
      Ly: 1000,
      es: 0.89,
      ed: 6,
      w: 14,
      tx: 745,
      ts: 0.83,
      bx: 0.94,
      by: 0.85,
      hs: 0.84,
      fs: 0.92,
      Fl: 358,
      Fr: 584,
      big: 1.06,
      pk: 0.76,
      py: 741,
      H: [300, 1000, 640, 1000],
      E: [262, 678, 985],
      eye: [
        [366, 580, 5],
        [599, 585, 5],
      ],
      hi: 'b-roll',
      item: '쪽쪽이',
    },
    k: {
      name: '꼬마 모아',
      u: 0.93,
      cx: 130,
      fx: 70,
      HD: 44,
      hx: 0.95,
      hy: 0.97,
      Lx: 282,
      Rx: 656,
      Ly: 966,
      es: 0.95,
      ed: 4,
      w: 8,
      tx: 760,
      ts: 0.92,
      bx: 0.97,
      by: 0.92,
      hs: 0.9,
      fs: 0.96,
      Fl: 356,
      Fr: 592,
      big: 1.04,
      pk: 0.76,
      py: 741,
      H: [282, 966, 656, 966],
      E: [240, 698, 948],
      eye: [
        [368, 576, 5],
        [597, 581, 5],
      ],
      hi: 'k-greet',
      item: '망토·방패',
    },
    s: {
      name: '청소년 모아',
      u: 0.97,
      cx: 152,
      fx: 35,
      HD: 22,
      hx: 0.975,
      hy: 0.985,
      Lx: 270,
      Rx: 652,
      Ly: 938,
      es: 0.975,
      ed: 2,
      w: 4,
      tx: 765,
      ts: 0.96,
      bx: 0.985,
      by: 0.96,
      hs: 0.95,
      fs: 0.98,
      Fl: 355,
      Fr: 595,
      big: 1.02,
      pk: 0.76,
      py: 741,
      H: [270, 938, 652, 938],
      E: [233, 702, 926],
      eye: [
        [369, 574, 5],
        [596, 579, 5],
      ],
      hi: 's-greet',
      item: '리본·소품',
    },
    a: {
      name: '어른 모아',
      u: 1,
      cx: 175,
      fx: 0,
      big: 1,
      hs: 1,
      H: [265, 908, 650, 917],
      E: [226, 704, 905],
      eye: [
        [370, 572, 5],
        [595, 577, 5],
      ],
      hi: 'greet',
      item: '도토리',
    },
  }
  const cf = () => CF[sgOf(st.id)]
  const TAU = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    exp = Math.exp
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t
  const ramp = (t, a, b) => {
    t = clamp((t - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d))
  const back = (t, a, b) => {
    t = clamp((t - a) / (b - a))
    const c = 1.9
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
  } // 살짝 넘쳤다 돌아옴
  const fall = (t, a, b) => clamp((t - a) / (b - a)) ** 2
  const hop = (t, a, b) => {
    t = (t - a) / (b - a)
    return t <= 0 || t >= 1 ? 0 : 4 * t * (1 - t)
  }
  const jel = (t, a, k = 8, w = 19) =>
    t < a ? 0 : exp(-(t - a) * k) * cos((t - a) * w) // 착지 뒤 말랑한 흔들림
  const bump = (x, y, cx, cy, r) =>
    exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r))
  const rot = (x, y, px, py, a) => {
    const c = cos(a),
      s = sin(a)
    x -= px
    y -= py
    return [px + x * c - y * s, py + x * s + y * c]
  }

  /* ---------- 포즈: 동작 이름과 시간만으로 정해지는 값 ---------- */
  const zero = () => ({
    x: 0,
    y: 0,
    sx: 1,
    sy: 1,
    rot: 0,
    lean: 0,
    hx: 0,
    hy: 0,
    hr: 0,
    br: 0,
    crouch: 0,
    tail: 0,
    wag: 0.04,
    wagS: 2.2,
    eL: 0,
    eR: 0,
    lx: 0,
    ly: 0,
    lr: 0,
    rx: 0,
    ry: 0,
    rr: 0,
    grip: 0,
    nx: 0,
    ny: 0,
    nr: 0,
    nsx: 1,
    nsy: 1,
    fLx: 0,
    fLy: 0,
    fLr: 0,
    fRx: 0,
    fRy: 0,
    fRr: 0,
    closed: 0,
    lookX: 0,
    lookY: 0,
    suck: 0,
    ring: 0,
    butt: 0,
    cape: 0,
    bdg: 0,
    dirt: 0,
    bw: 0,
    lfy: 0,
    lfr: 0,
    nt: 0,
    pd: 0,
    cn: 0,
    cy: 0,
    cs: 0,
    aL: 0,
    aR: 0,
    tL: 0,
    tR: 0,
    ln: 1,
  })
  const blinkAt = (t, a) => pulse(t, a, a + 0.07, a + 0.1, a + 0.2)
  function poseB(id, t) {
    if (id.startsWith('b-face-')) {
      const p = raw(id.slice(2), t)
      p.hy *= 0.5
      p.y *= 0.7
      p.lx = p.ly = p.rx = p.ry = 0
      p.suck = id === 'b-face-sleepy' ? 0 : 0.35 * Math.max(0, sin(t * 5))
      p.ring = 0.05 * sin(t * 5)
      return p
    }
    const p = zero(),
      b = (TAU * t) / 4
    p.eye = 'open'
    p.br = sin(b * 2)
    p.closed = blinkAt(t % 4, 2.05)
    const suck = (r, a = 1) => {
      p.suck = a * Math.max(0, sin(TAU * r * t))
      p.ring = 0.1 * a * sin(TAU * r * t - 0.9)
    }
    switch (id) {
      case 'b-idle': {
        const on = pulse(t, 0.3, 0.5, 1.6, 1.8) + pulse(t, 2.5, 2.7, 3.5, 3.7)
        suck(2.5, on)
        p.hr = 0.02 * sin(b)
        p.lookX = 0.4 * sin(b)
        p.eL = -0.15 * pulse(t, 1.9, 1.96, 2, 2.1)
        break
      }
      case 'b-look': {
        const l = pulse(t, 0.2, 0.5, 1.2, 1.5),
          r = pulse(t, 1.35, 1.65, 2.4, 2.7),
          u = pulse(t, 2.7, 3, 3.6, 4)
        p.lookX = -1 * l + 1 * r
        p.lookY = -0.9 * u
        p.hr = -0.07 * l + 0.13 * r - 0.02 * u
        p.hx = -20 * l + 22 * r
        p.hy = -10 * l - 10 * r - 34 * u
        p.eL = 0.1 * l - 0.02 * r + 0.09 * u
        p.eR = 0.03 * l + 0.09 * r - 0.09 * u
        p.eye = u > 0.5 ? 'spark' : 'open'
        p.wag = 0.04 + 0.05 * u
        p.wagS = 8
        p.closed =
          pulse(t, 1.27, 1.33, 1.36, 1.45) + pulse(t, 2.55, 2.62, 2.65, 2.74)
        suck(3, u)
        break
      }
      case 'b-suck': {
        suck(2.5)
        p.hy = 5 * sin(TAU * 2.5 * t)
        p.eye = 'happy'
        p.closed = 0
        p.hr = 0.03 * sin((TAU * t) / 2.4)
        p.wag = 0.06
        p.wagS = TAU / 1.2
        break
      }
      case 'b-crawl': {
        const q = (TAU * t) / 0.8,
          s = sin(q),
          c = cos(q)
        p.x = 20 * sin((TAU * t) / 2.4)
        p.rot = 0.075 * s
        p.y = -10 * Math.abs(s)
        p.fLy = -46 * Math.max(0, -s)
        p.fRy = -46 * Math.max(0, s)
        p.fLr = -0.22 * Math.max(0, -s)
        p.fRr = 0.22 * Math.max(0, s)
        p.lx = -14 - 6 * c
        p.ly = -22 + 12 * s
        p.lr = 0.25 * s
        p.rx = 14 - 6 * c
        p.ry = -22 - 12 * s
        p.rr = 0.25 * s
        p.hr = -0.05 * sin(q - 0.5)
        p.hy = 5 * cos(q * 2 - 0.8)
        p.tail = 0.07 * sin(q - 1.2)
        p.ring = 0.2 * sin(q - 1)
        p.eL = 0.07 * sin(q * 2)
        p.eR = 0.07 * sin(q * 2 - 0.5)
        p.br = 0
        p.closed = blinkAt(t, 1.4)
        break
      }
      case 'b-play': {
        const w = pulse(t, 0.1, 0.3, 1.35, 1.5),
          z = sin(TAU * 3.2 * t) * w,
          h = hop(t, 1.62, 2.12),
          l = jel(t, 2.12),
          pre = pulse(t, 1.35, 1.5, 1.56, 1.66)
        p.butt = 0.1 * z
        p.tail = 0.08 * z
        p.hy = 26 * w + 14 * pre
        p.hr = -0.035 * z
        p.lookY = 0.3 * w
        p.y = -210 * h
        p.sy = 1 - 0.14 * pre + 0.07 * (h > 0) * (1 - h) - 0.16 * l
        p.sx = 1 + 0.12 * pre - 0.05 * (h > 0) * (1 - h) + 0.13 * l
        const f = sin(Math.PI * clamp((t - 1.62) / 0.5))
        p.aL = p.aR = clamp(f * 1.7)
        p.tL = p.tR = 0.66
        p.fLr = -0.3 * f
        p.fRr = 0.3 * f
        p.fLy = p.fRy = 8 * f
        p.ring = 0.35 * f + 0.2 * l
        p.eye = t > 1.6 && t < 3 ? (h > 0 ? 'excited' : 'happy') : 'open'
        p.closed =
          pulse(t, 1.5, 1.57, 1.59, 1.66) + pulse(t, 2.94, 3, 3.02, 3.12)
        p.wag = 0.03 + 0.06 * pulse(t, 2.1, 2.3, 2.9, 3.2)
        p.wagS = 10
        p.br = 0
        break
      }
      case 'b-roll': {
        const a = pulse(t, 0.1, 0.3, 2.2, 2.6),
          z = sin(TAU * t * 2.4) * a,
          u = Math.abs(sin(TAU * t * 2.4)) * a
        p.rot = 0.035 * z
        p.hr = 0.07 * z
        p.y = -14 * u
        p.sy = 1 + 0.035 * (u - 0.5) * a
        p.sx = 1 - 0.03 * (u - 0.5) * a
        p.eye = a > 0.4 ? 'excited' : 'open'
        p.closed =
          pulse(t, 0.16, 0.23, 0.25, 0.32) + pulse(t, 2.42, 2.48, 2.5, 2.6)
        p.ring = 0.28 * sin(TAU * t * 2.4 - 1)
        p.aL = p.aR = a
        p.tL = 0.62 + 0.26 * z
        p.tR = 0.62 - 0.26 * z
        p.fLy = -24 * Math.max(0, -z)
        p.fRy = -24 * Math.max(0, z)
        p.eL = 0.06 * z
        p.eR = 0.06 * z
        p.wag = 0.04 + 0.06 * a
        p.wagS = TAU * 2.4
        p.br = 0
        break
      }
      case 'b-tap': {
        const a = pulse(t, 0.15, 0.35, 2.1, 2.4),
          q = TAU * 2.5 * t,
          h = Math.max(0, sin(q)) * a
        p.rx = -62 * a + 30 * h
        p.ry = 10 * a - 46 * h
        p.rr = -0.28 * h
        p.lx = 56 * a - 26 * (1 - h) * a
        p.ly = 10 * a - 40 * (1 - h) * a
        p.hr = 0.07 * a
        p.hy = 12 * a + 4 * h
        p.lookX = 0.35 * a
        p.lookY = 0.95 * a
        p.eL = 0.05 * a
        p.eR = -0.06 * a
        p.sy = 1 - 0.012 * (1 - h) * a
        p.butt = 0.03 * sin(q) * a
        p.wag = 0.04 + 0.05 * a
        p.wagS = 9
        p.closed = blinkAt(t, 2.35)
        p.suck = 0.6 * h
        break
      }
      case 'b-sleep': {
        const s = sin(b)
        p.br = -1.6 * s
        p.hy = 34 - 7 * s
        p.hr = 0.07
        p.eL = -0.26 + 0.02 * s
        p.eR = 0.26 - 0.02 * s
        p.tail = 0.04
        p.wag = 0.012
        p.wagS = TAU / 4
        p.eye = 'sleep'
        p.closed = 0
        p.suck =
          0.5 * Math.max(0, sin(TAU * 1.5 * t)) * pulse(t, 1.6, 1.8, 2.9, 3.1)
        p.ring = 0.05 * sin(TAU * 1.5 * t) * pulse(t, 1.6, 1.8, 2.9, 3.1)
        p.butt = 0.006 * s
        break
      }
    }
    return p
  }
  // 꼬마: 망토(cape 0 내려옴 ~ 1 펄럭)와 방패(bdg 기울기)가 더해짐
  function poseK(id, t) {
    if (id.startsWith('k-face-')) {
      const p = raw(id.slice(2), t)
      p.y *= 0.85
      p.nx = p.ny = 0
      p.cape = id === 'k-face-sleepy' ? 0 : 0.1
      return p
    }
    const p = zero(),
      b = (TAU * t) / 4
    p.eye = 'open'
    p.br = sin(b * 2)
    p.closed = blinkAt(t % 4, 2.05)
    p.cape = 0.05 + 0.04 * sin(b)
    switch (id) {
      case 'k-idle':
        p.lookX = 0.45 * sin(b)
        p.hr = 0.02 * sin(b)
        p.eR =
          0.16 *
          (pulse(t, 3, 3.05, 3.07, 3.12) + pulse(t, 3.16, 3.21, 3.23, 3.3))
        break
      case 'k-greet': {
        const a = back(t, 0.12, 0.5) * (1 - ramp(t, 2.15, 2.6)),
          w = sin((t - 0.4) * TAU * 2.6) * pulse(t, 0.35, 0.55, 1.95, 2.2)
        p.aL = a
        p.tL = 0.66 + 0.36 * w
        p.hr = 0.09 * a + 0.018 * w
        p.hx = 10 * a
        p.lean = 0.025 * a
        p.bdg = 0.05 * w
        p.cape = 0.05 + 0.22 * a
        p.wag = 0.04 + 0.05 * a
        p.wagS = 8
        p.eye = a > 0.5 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.2, 0.27, 0.29, 0.36) + pulse(t, 2.2, 2.27, 2.29, 2.38)
        break
      }
      case 'k-hero': {
        const pre = pulse(t, 0.05, 0.25, 0.32, 0.45),
          a = back(t, 0.36, 0.7) * (1 - ramp(t, 2.7, 3.15))
        p.aR = a
        p.tR = 0.5 + 0.03 * sin(t * 5)
        p.ln = 1 + 0.06 * a
        p.ry = 26 * pre
        p.lx = -14 * a
        p.ly = 26 * a + 20 * pre
        p.lr = -0.2 * a
        p.sy = 1 - 0.12 * pre + 0.045 * a
        p.sx = 1 + 0.09 * pre - 0.02 * a
        p.hy = 16 * pre - 14 * a
        p.hr = -0.075 * a
        p.rot = -0.02 * a
        p.lookX = 0.5 * a
        p.lookY = -0.7 * a
        p.cape = 0.05 + 0.8 * a
        p.wag = 0.03 + 0.03 * a
        p.wagS = 6
        p.eL = 0.06 * a
        p.eR = -0.06 * a
        p.eye = a > 0.5 ? 'spark' : 'open'
        p.closed =
          pulse(t, 0.3, 0.36, 0.38, 0.46) +
          blinkAt(t, 1.9) +
          pulse(t, 2.78, 2.85, 2.87, 2.96)
        break
      }
      case 'k-run': {
        const q = (TAU * t) / 0.48,
          s = sin(q),
          u = Math.abs(cos(q))
        p.x = 10 * sin((TAU * t) / 2.4)
        p.lean = -0.075
        p.rot = 0.022 * s
        p.y = -30 * u
        p.sy = 1 + 0.05 * (u - 0.55)
        p.sx = 1 - 0.04 * (u - 0.55)
        p.fLy = -54 * Math.max(0, s)
        p.fLx = -26 * s
        p.fLr = -0.25 * Math.max(0, s)
        p.fRy = -54 * Math.max(0, -s)
        p.fRx = 26 * s
        p.fRr = 0.25 * Math.max(0, -s)
        p.lx = -16 + 20 * s
        p.ly = -10 - 26 * Math.max(0, -s)
        p.rx = 16 + 20 * s
        p.ry = -10 - 26 * Math.max(0, s)
        p.hr = -0.03 * sin(q - 0.5) - 0.02
        p.hy = 5 * cos(q * 2 - 0.6)
        p.bdg = 0.09 * sin(q - 0.8)
        p.cape = 0.72 + 0.1 * sin(q * 2)
        p.tail = -0.05 + 0.04 * sin(q - 1.1)
        p.eL = -0.1 + 0.05 * sin(q * 2)
        p.eR = -0.08 + 0.05 * sin(q * 2 - 0.5)
        p.lookX = -0.75
        p.br = 0
        p.closed = blinkAt(t, 1.3)
        break
      }
      case 'k-fly': {
        const pre = pulse(t, 0.05, 0.3, 0.36, 0.48),
          up = back(t, 0.42, 0.85) * (1 - fall(t, 1.72, 2.05)),
          l = jel(t, 2.05),
          on = pulse(t, 0.42, 0.6, 1.75, 2.0)
        p.y = -300 * up - 12 * sin(TAU * 1.1 * (t - 0.85)) * on
        p.sy = 1 - 0.17 * pre + 0.05 * on - 0.17 * l
        p.sx = 1 + 0.12 * pre - 0.03 * on + 0.13 * l
        p.rot = 0.07 * on + 0.015 * sin(TAU * 1.1 * t) * on
        p.aR = on
        p.tR = 0.42
        p.ln = 1 + 0.08 * on
        p.ry = 30 * pre
        p.lx = -34 * on
        p.ly = 22 * on + 24 * pre
        p.lr = 0.2 * on
        p.fLy = p.fRy = 12 * on
        p.fLr = -0.32 * on
        p.fRr = 0.3 * on
        p.hr = -0.05 * on
        p.lookX = 0.5 * on
        p.lookY = -0.8 * on + 0.4 * pre
        p.cape = 0.05 + 0.95 * on
        p.bdg = -0.1 * on
        p.br = 0
        p.eye =
          t > 0.45 && t < 1.9 ? 'spark' : t >= 1.9 && t < 2.7 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.38, 0.44, 0.46, 0.52) +
          pulse(t, 1.84, 1.89, 1.92, 2) +
          pulse(t, 2.64, 2.7, 2.72, 2.82)
        break
      }
      case 'k-badge': {
        const a = back(t, 0.12, 0.5) * (1 - ramp(t, 2.55, 2.95)),
          n =
            Math.max(0, sin((t - 0.7) * TAU * 1.6)) *
            pulse(t, 0.6, 0.75, 1.8, 2.0)
        p.rx = (-46 + 34 * n) * a
        p.ry = (58 - 14 * n) * a
        p.rr = -0.25 * a
        p.lx = -16 * a
        p.ly = 30 * a
        p.lr = -0.2 * a
        p.sy = 1 + 0.035 * a
        p.hy = -12 * a + 4 * n
        p.hr = 0.06 * a
        p.bdg = 0.12 * n * a
        p.cape = 0.05 + 0.25 * a
        p.lookY = 0.35 * pulse(t, 0.2, 0.4, 1, 1.3)
        p.eye = t > 1.2 && t < 2.7 ? 'happy' : 'open'
        p.closed =
          pulse(t, 1.13, 1.19, 1.21, 1.29) + pulse(t, 2.63, 2.69, 2.71, 2.8)
        p.wag = 0.04 + 0.05 * a
        p.wagS = 8
        break
      }
      case 'k-try': {
        const e = pulse(t, 0.15, 0.4, 1.5, 1.62),
          j = hop(t, 1.62, 2.14),
          sh = sin(t * 62) * pulse(t, 0.6, 1.1, 1.45, 1.6),
          l = jel(t, 2.14),
          w = pulse(t, 1.62, 1.8, 2.95, 3.3)
        p.x = 4 * sh
        p.sy = 1 - 0.13 * e + 0.06 * (j > 0) * (1 - j) - 0.15 * l
        p.sx = 1 + 0.1 * e - 0.04 * (j > 0) * (1 - j) + 0.12 * l
        p.hy = 20 * e
        p.hr = 0.012 * sh + 0.05 * w
        p.y = -210 * j
        p.lx = 24 * e
        p.rx = -24 * e
        p.ly = p.ry = 16 * e
        p.aL = p.aR = w
        p.tL = 0.5 + 0.12 * sin(t * 13)
        p.tR = 0.5 - 0.12 * sin(t * 13)
        p.eL = -0.2 * e
        p.eR = 0.2 * e
        p.cape = 0.05 + 0.7 * pulse(t, 1.62, 1.75, 2.2, 2.8)
        p.bdg = 0.03 * sh
        p.br = 0
        p.eye =
          t < 1.62 ? (e > 0.4 ? 'focus' : 'open') : t < 3.1 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.22, 0.28, 0.3, 0.38) +
          pulse(t, 1.56, 1.6, 1.62, 1.7) +
          pulse(t, 3.03, 3.09, 3.11, 3.2)
        p.wag = 0.03 + 0.05 * w
        p.wagS = 9
        break
      }
      case 'k-cheer': {
        const J = [
          [0.36, 0.92],
          [1.16, 1.76],
        ]
        let h = 0,
          sq = 0,
          v = 0,
          f = 0
        for (const [a, z] of J) {
          const q = (t - a) / (z - a)
          h += hop(t, a, z) * (a > 1 ? 1.12 : 0.85)
          if (q > 0 && q < 1) {
            v = (2 * q - 1) ** 2
            f = sin(Math.PI * q)
          }
          sq += pulse(t, a - 0.26, a - 0.09, a - 0.05, a + 0.02) * 0.8
          sq += t > z && t < z + 0.25 && a < 1 ? jel(t, z) * 0.7 : 0
        }
        const l = jel(t, 1.76),
          a = back(t, 0.3, 0.6) * (1 - ramp(t, 2.75, 3.15)),
          w = sin((t - 1.9) * TAU * 1.5) * pulse(t, 1.95, 2.1, 2.7, 3)
        p.y = -270 * h
        p.sy = 1 - 0.17 * sq + 0.08 * v - 0.18 * l
        p.sx = 1 + 0.13 * sq - 0.05 * v + 0.14 * l
        p.fLr = -0.3 * f
        p.fRr = 0.3 * f
        p.fLy = p.fRy = 14 * f
        p.aL = p.aR = a
        p.tL = 0.58 - 0.2 * w
        p.tR = 0.58 + 0.2 * w
        p.ln = 1
        p.ly = p.ry = 20 * sq
        p.hr = 0.07 * w
        p.rot = 0.035 * w
        p.cape = 0.08 + 0.6 * f + 0.25 * a
        p.bdg = 0.07 * w
        p.wag = 0.04 + 0.06 * a
        p.wagS = 9
        p.eye = t > 0.3 && t < 2.95 ? (h > 0 ? 'excited' : 'happy') : 'open'
        p.closed =
          pulse(t, 0.22, 0.28, 0.3, 0.38) + pulse(t, 2.88, 2.94, 2.96, 3.05)
        p.br = 0
        break
      }
      case 'k-sleep': {
        const s = sin(b),
          n = ramp(t, 2.4, 3.55) * (1 - ramp(t, 3.55, 3.72))
        p.br = -1.6 * s
        p.hy = 26 - 6 * s + 16 * n
        p.hr = 0.06 + 0.06 * n
        p.lx = 26
        p.rx = -26
        p.ly = p.ry = 14 - 3 * s
        p.eL = -0.24 + 0.02 * s
        p.eR = 0.24 - 0.02 * s
        p.tail = 0.035
        p.wag = 0.015
        p.wagS = TAU / 4
        p.cape = 0.015 + 0.015 * s
        p.eye = 'sleep'
        p.closed = 0
        break
      }
    }
    return p
  }
  // 청소년: 리본은 bdg로 흔들리고, 기입장·연필·동전은 쓸 때만 꺼냄
  function poseS(id, t) {
    if (id.startsWith('s-face-')) {
      const p = raw(id.slice(2), t)
      p.nx = p.ny = 0
      return p
    }
    const p = zero(),
      b = (TAU * t) / 4
    p.eye = 'open'
    p.br = sin(b * 2)
    p.closed = blinkAt(t % 4, 2.05)
    switch (id) {
      case 's-idle':
        p.lookX = 0.45 * sin(b)
        p.hr = 0.02 * sin(b)
        p.bdg = 0.02 * sin(b * 2)
        p.eL =
          -0.16 *
          (pulse(t, 3, 3.05, 3.07, 3.12) + pulse(t, 3.16, 3.21, 3.23, 3.3))
        break
      case 's-greet':
      case 's-cheer':
      case 's-sleep': {
        const q = poseK('k' + id.slice(1), t)
        q.cape = 0
        return q
      }
      case 's-walk': {
        const q = raw('walk', t),
          s = sin((TAU * t) / 0.6)
        q.nx = q.ny = q.nr = 0
        q.lx = -8 + 16 * s
        q.rx = 8 + 16 * s
        q.ly = -12 - 20 * Math.max(0, -s)
        q.ry = -12 - 20 * Math.max(0, s)
        q.bdg = 0.11 * sin((TAU * t) / 0.6 - 0.8)
        q.eye = 'happy'
        q.closed = 0
        return q
      }
      case 's-write': {
        const a = back(t, 0.15, 0.55) * (1 - ramp(t, 4.2, 4.6)),
          w = pulse(t, 0.75, 0.9, 1.7, 1.85) + pulse(t, 2.05, 2.2, 2.95, 3.1),
          q = TAU * 4.2 * t,
          d = pulse(t, 0.5, 0.7, 3, 3.2),
          ok = pulse(t, 3.25, 3.45, 4.1, 4.4)
        p.nt = a
        p.pd = 0.16 * sin(q) * w
        p.lx = 42 * a
        p.ly = 66 * a
        p.rx = (-34 + 15 * sin(q) + 16 * sin(t * 2.6) * (w > 0)) * a - 10 * ok
        p.ry = (4 + 6 * sin(q * 2) * w - 34 * ok) * a
        p.rr = 0.08 * sin(q) * w
        p.hr = 0.06 * d - 0.05 * ok
        p.hy = 14 * d - 10 * ok
        p.lookX = 0.35 * d * sin(t * 2.6)
        p.lookY = 0.95 * d
        p.eye = ok > 0.4 ? 'happy' : 'open'
        p.closed =
          pulse(t, 1.86, 1.92, 1.95, 2.04) +
          pulse(t, 3.24, 3.3, 3.32, 3.4) +
          pulse(t, 4.18, 4.24, 4.26, 4.35)
        p.sy = 1 + 0.025 * ok
        p.tail = 0.03 * sin(t * 3)
        p.wag = 0.03 + 0.05 * ok
        p.wagS = 9
        p.eL = 0.05 * sin(q * 0.5) * w
        break
      }
      case 's-think': {
        const a = back(t, 0.15, 0.5) * (1 - ramp(t, 1.95, 2.15)),
          i = pulse(t, 2.0, 2.15, 3.2, 3.5),
          h = hop(t, 2.05, 2.42),
          l = jel(t, 2.42)
        p.rx = -84 * a
        p.ry = -92 * a + 4 * sin(t * 9) * a
        p.rr = -0.3 * a
        p.lx = 44 * a
        p.ly = 34 * a
        p.hr = 0.12 * a - 0.03 * i
        p.hx = 10 * a
        p.lookX = 0.75 * a * cos(t * 1.7)
        p.lookY = -0.95 * a
        p.eL = 0.08 * a
        p.eR = -0.12 * a
        p.y = -120 * h
        p.sy = 1 + 0.05 * (h > 0) - 0.12 * l
        p.sx = 1 - 0.04 * (h > 0) + 0.1 * l
        p.aR = i
        p.tR = 0.42
        p.eye = i > 0.4 ? 'spark' : 'open'
        p.closed =
          blinkAt(t, 1.1) +
          pulse(t, 1.96, 2.02, 2.04, 2.12) +
          pulse(t, 3.24, 3.31, 3.33, 3.42)
        p.tail = 0.05 * sin(t * 1.8) * a
        p.wag = 0.02 + 0.06 * i
        p.wagS = 10
        p.bdg = 0.08 * l
        break
      }
      case 's-raise': {
        const a = back(t, 0.2, 0.5) * (1 - ramp(t, 2.45, 2.8)),
          u =
            Math.abs(sin(TAU * 1.4 * (t - 0.55))) *
            pulse(t, 0.55, 0.7, 2.1, 2.35)
        p.aR = a
        p.tR = 0.4 + 0.1 * sin(TAU * 2.8 * t) * a
        p.ln = 1 + 0.04 * u
        p.y = -46 * u
        p.sy = 1 + 0.05 * a + 0.05 * (u - 0.4) * a
        p.sx = 1 - 0.035 * a
        p.hy = -10 * a
        p.hr = -0.05 * a
        p.lookY = -0.35 * a
        p.lx = 22 * a
        p.ly = 20 * a
        p.fLr = -0.12 * u
        p.fRr = 0.12 * u
        p.bdg = 0.08 * sin(TAU * 1.4 * t) * a
        p.eL = 0.06 * a
        p.eR = -0.05 * a
        p.eye = a > 0.5 ? 'spark' : 'open'
        p.closed =
          pulse(t, 0.2, 0.26, 0.28, 0.36) +
          blinkAt(t, 1.5) +
          pulse(t, 2.5, 2.57, 2.59, 2.68)
        p.wag = 0.04 + 0.05 * a
        p.wagS = 10
        p.br = 0
        break
      }
      case 's-coin': {
        const a = back(t, 0.12, 0.45) * (1 - ramp(t, 2.95, 3.25)),
          pre = pulse(t, 0.5, 0.72, 0.78, 0.86),
          q = clamp((t - 0.82) / 1.0),
          f = t > 0.82 && t < 1.82,
          h = f ? 4 * q * (1 - q) : 0,
          c = pulse(t, 1.8, 1.87, 1.9, 2.15),
          j = pulse(t, 1.95, 2.15, 2.7, 3)
        p.cn = a
        p.cy = -690 * h + 20 * pre + 24 * c
        p.cs = f ? TAU * 3 * q : 0
        p.lx = 62 * a
        p.rx = -60 * a
        p.ly = p.ry =
          (24 - 26 * f * pulse(t, 0.8, 0.84, 0.9, 1.05)) * a + 20 * pre + 24 * c
        p.sy = 1 - 0.06 * pre + 0.03 * h - 0.07 * c
        p.sx = 1 + 0.04 * pre - 0.02 * h + 0.05 * c
        p.lookY = f
          ? 1 - 2 * clamp(h * 1.5)
          : 0.8 * pulse(t, 0.35, 0.5, 0.8, 0.9)
        p.hy = -16 * h + 14 * c
        p.hr = 0.05 * sin(t * 7) * j
        p.rot = 0.02 * sin(t * 7) * j
        p.eye = t > 1.9 && t < 3 ? 'happy' : f && h > 0.3 ? 'spark' : 'open'
        p.closed =
          pulse(t, 1.83, 1.89, 1.92, 1.99) + pulse(t, 2.94, 3, 3.02, 3.1)
        p.bdg = 0.1 * c
        p.wag = 0.03 + 0.05 * j
        p.wagS = 10
        break
      }
      case 's-ribbon': {
        const a = back(t, 0.15, 0.45) * (1 - ramp(t, 1.55, 1.85)),
          w = sin(TAU * 2.6 * t) * pulse(t, 0.5, 0.65, 1.35, 1.5),
          o = pulse(t, 1.7, 1.95, 2.5, 2.85)
        p.lx = (66 + 9 * w) * a - 10 * o
        p.rx = (-66 + 9 * w) * a + 10 * o
        p.ly = (10 - 9 * w) * a + 18 * o
        p.ry = (10 + 9 * w) * a + 18 * o
        p.bdg = 0.17 * w
        p.hy = 10 * a - 16 * o
        p.hr = 0.035 * w - 0.05 * o
        p.lookY = 0.9 * a
        p.sy = 1 - 0.015 * a + 0.04 * o
        p.sx = 1 - 0.015 * o
        p.eye = o > 0.4 ? 'happy' : 'open'
        p.closed =
          blinkAt(t, 0.95) +
          pulse(t, 1.68, 1.74, 1.76, 1.84) +
          pulse(t, 2.52, 2.58, 2.6, 2.7)
        p.eL = 0.07 * o
        p.eR = -0.07 * o
        p.wag = 0.03 + 0.05 * o
        p.wagS = 9
        break
      }
    }
    return p
  }
  // 지침: 눈꺼풀·귀·어깨가 처지고 한숨. 꼬질꼬질(dirt 1): 연한 얼룩 몇 개, 삐친 털, 나뭇잎
  function poseWorn(id, t) {
    const g = sgOf(id),
      p = zero(),
      b = (TAU * t) / 4,
      s = sin(b),
      tired = id.endsWith('tired')
    p.br = s
    p.wag = 0.012
    p.wagS = TAU / 4
    p.eye = 'open'
    if (tired) {
      const sigh = pulse(t, 2.1, 2.6, 2.75, 3.3),
        dr = ramp(t, 0.4, 1.9) * (1 - ramp(t, 1.95, 2.1))
      p.eye = 'weary'
      p.lookY = 0.35
      p.closed =
        g === 'k'
          ? pulse(t, 0.9, 0.97, 1, 1.09) + pulse(t, 2.7, 2.77, 2.8, 2.89)
          : pulse(t, 2.0, 2.14, 3.1, 3.25) + pulse(t, 0.9, 0.97, 1, 1.09)
      p.eL = -0.33 + 0.02 * s
      p.eR = 0.31 - 0.02 * s
      p.tail = 0.08
      p.hr = 0.05 + 0.02 * s
      p.hy = 20 + 4 * s + 10 * sigh - 8 * pulse(t, 1.95, 2.15, 2.2, 2.6)
      p.sy = 0.965 - 0.03 * sigh
      p.sx = 1.02 + 0.018 * sigh
      p.lx = -8
      p.rx = 8
      p.ly = p.ry = 40 + 8 * sigh
      p.lr = -0.12
      p.rr = 0.12
      if (g === 'b') {
        const w = sin(TAU * t * 1.5) * pulse(t, 2.3, 2.6, 3.2, 3.5)
        p.rot = 0.028 * s
        p.hr = 0.07 * s + 0.03 * w
        p.lx = 10
        p.rx = -10
        p.ly = p.ry = 26 - 14 * Math.abs(w)
        p.ring = 0.12 * s + 0.12 * w
        p.suck =
          0.6 * Math.max(0, sin(TAU * 1.5 * t)) * pulse(t, 0.2, 0.4, 1.2, 1.4)
      }
      if (g === 'k') {
        const h = sin(TAU * 1.25 * t)
        p.br = 1.7 * h
        p.hy = 22 + 7 * h
        p.hr = 0.04
        p.sy = 0.96 + 0.014 * h
        p.sx = 1.022 - 0.01 * h
        p.ly = p.ry = 38 - 5 * h
        p.lookX = 0.2 * s
        p.bdg = 0.03 * h
        p.cape = 0.02
      }
      if (g === 's') {
        p.nt = 1
        p.pd = 0.05 * s
        p.lx = 44
        p.ly = 68
        p.rx = -30
        p.ry = 22 + 12 * dr
        p.lr = p.rr = 0
        p.hy = 12 + 30 * dr - 12 * pulse(t, 1.95, 2.15, 2.2, 2.6)
        p.hr = 0.05 + 0.07 * dr
        p.lookX = 0.2
      }
      if (g === 'a') {
        p.ny = 44 + 10 * sigh
        p.nr = 0.05
        p.lx = -2
        p.rx = 2
        p.ly = p.ry = p.ny + 4
        p.lr = p.rr = 0
        p.crouch = 0.35 + 0.3 * sigh
      }
      return p
    }
    p.dirt = 1
    p.closed = blinkAt(t % 4, 1.15)
    p.eL = -0.06
    p.eR = 0.08
    p.wag = 0.03
    p.wagS = TAU
    if (g === 'b') {
      const w = sin((TAU * t) / 1)
      p.rot = 0.03 * w
      p.hr = 0.05 * w
      p.eye = 'happy'
      p.closed = 0
      p.lx = 30
      p.rx = -30 + 14 * w
      p.ly = 12 - 8 * w
      p.ry = 12 + 8 * w
      p.ring = 0.16 * sin(TAU * t - 0.8)
      p.wag = 0.05
      p.wagS = TAU * 2
    }
    if (g === 'k') {
      const a = pulse(t, 0.9, 1.25, 2.7, 3.05),
        w = sin(TAU * 2 * t) * a
      p.hy = -10 * a
      p.hr = -0.06 * a + 0.02 * w
      p.rx = (34 + 20 * w) * a
      p.ry = (-150 + 10 * w) * a
      p.rr = 0.15 * w
      p.lx = -12 * a
      p.ly = 24 * a
      p.lookX = -0.4 * a
      p.eye = a > 0.5 ? 'happy' : 'open'
      p.cape = 0.06 + 0.06 * a
      p.sy = 1 + 0.02 * a
    }
    if (g === 's') {
      const l = pulse(t, 0.2, 0.5, 1.0, 1.25),
        r = pulse(t, 1.15, 1.45, 1.95, 2.2),
        u = pulse(t, 2.35, 2.5, 3.3, 3.6),
        w = sin(TAU * 4 * t) * u
      p.lookX = -l + r
      p.lookY = 0.9 * (l + r)
      p.hr = -0.08 * l + 0.09 * r + 0.03 * w
      p.hy = 14 * (l + r) - 4 * u
      p.lx = 16 * r - 26 * l
      p.ly = -10 * l
      p.rx = -16 * l + 26 * r
      p.ry = -10 * r
      p.eye = u > 0.4 ? 'excited' : 'open'
      p.closed =
        pulse(t, 2.26, 2.33, 2.36, 2.44) + pulse(t, 3.42, 3.49, 3.52, 3.62)
      p.x = 5 * w
      p.eL = -0.2 * u
      p.eR = 0.2 * u
      p.bdg = 0.08 * w
    }
    if (g === 'a') {
      const a = pulse(t, 1.1, 1.25, 2.0, 2.35),
        w = sin(TAU * 5.5 * t) * a
      p.lookY = 0.6 * pulse(t, 0.2, 0.5, 0.85, 1.05)
      p.hy = 10 * pulse(t, 0.2, 0.5, 0.85, 1.05)
      p.rot = 0.035 * w
      p.x = 9 * w
      p.hr = -0.07 * w
      p.tail = 0.07 * w
      p.nr = 0.05 * w
      p.eye = a > 0.3 ? 'excited' : t > 2.35 && t < 3.7 ? 'happy' : 'open'
      p.closed =
        pulse(t, 1.04, 1.1, 1.12, 1.2) + pulse(t, 3.64, 3.7, 3.72, 3.82)
      p.eL = -0.1 * w
      p.eR = -0.1 * w
    }
    return p
  }
  function raw(id, t) {
    if (/(^|-)(tired|dirty)$/.test(id)) return poseWorn(id, t)
    const g = sgOf(id)
    if (g === 's') return poseS(id, t)
    if (g === 'b') return poseB(id, t)
    if (g === 'k') return poseK(id, t)
    const p = zero(),
      b = (TAU * t) / 4
    p.eye = 'open'
    p.br = sin(b * 2)
    p.closed = blinkAt(t % 4, 2.05)
    switch (id) {
      case 'idle':
      case 'face-base':
        p.lookX = 0.45 * sin(b)
        p.hr = 0.018 * sin(b)
        p.eL =
          -0.16 *
          (pulse(t, 3.0, 3.05, 3.07, 3.12) + pulse(t, 3.16, 3.21, 3.23, 3.3))
        break
      case 'greet': {
        const a = back(t, 0.12, 0.5) * (1 - ramp(t, 2.15, 2.6)),
          w = sin((t - 0.4) * TAU * 2.6) * pulse(t, 0.35, 0.55, 1.95, 2.2)
        p.aL = a
        p.tL = 0.66 + 0.36 * w
        p.hr = 0.09 * a + 0.018 * w
        p.hx = 10 * a
        p.nx = 20 * a
        p.nr = 0.07 * a
        p.rx = -6 * a
        p.lean = 0.025 * a
        p.wag = 0.04 + 0.05 * a
        p.wagS = 8
        p.eye = a > 0.5 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.2, 0.27, 0.29, 0.36) + pulse(t, 2.2, 2.27, 2.29, 2.38)
        break
      }
      case 'walk': {
        const q = (TAU * t) / 0.6,
          s = sin(q),
          u = Math.abs(cos(q))
        p.x = 26 * s
        p.rot = 0.05 * s
        p.y = -26 * u
        p.sy = 1 + 0.05 * (u - 0.55)
        p.sx = 1 - 0.04 * (u - 0.55)
        p.fLy = -46 * Math.max(0, s)
        p.fLr = -0.22 * Math.max(0, s)
        p.fLx = -8 * Math.max(0, s)
        p.fRy = -46 * Math.max(0, -s)
        p.fRr = 0.22 * Math.max(0, -s)
        p.fRx = 8 * Math.max(0, -s)
        p.hr = -0.06 * sin(q - 0.5)
        p.hy = 5 * cos(q * 2 - 0.6)
        p.ny = 5 * cos(q * 2 - 0.9)
        p.nr = -0.04 * s
        p.ly = p.ry = p.ny
        p.tail = 0.045 * sin(q - 1.1)
        p.eL = 0.1 * sin(q * 2 - 1)
        p.eR = 0.1 * sin(q * 2 - 1.5)
        p.br = 0
        p.lookX = 0.25 * sin((TAU * t) / 2.4)
        p.closed = blinkAt(t, 1.3)
        break
      }
      case 'jump': {
        const pre = pulse(t, 0.02, 0.26, 0.32, 0.42),
          h = hop(t, 0.38, 1.08),
          v = clamp((t - 0.73) / 0.35, -1, 1) * (h > 0),
          l = jel(t, 1.08)
        p.y = -330 * h
        p.sy = 1 - 0.19 * pre + 0.09 * v * v * (h > 0) - 0.19 * l
        p.sx = 1 + 0.14 * pre - 0.06 * v * v * (h > 0) + 0.15 * l
        p.crouch = 0.6 * pre + 0.5 * Math.max(0, l)
        p.rot = 0.05 * sin(TAU * clamp((t - 0.38) / 0.7))
        const f = Math.sin(Math.PI * clamp((t - 0.38) / 0.7))
        p.fLy = 16 * f
        p.fRy = 16 * f
        p.fLr = -0.3 * f
        p.fRr = 0.3 * f
        p.ny = -34 * f + 16 * Math.max(0, l)
        p.ly = p.ry = p.ny
        p.lookY = -0.5 * pre * 0 - 0.35 * f
        p.br = 0
        p.eye = t > 0.44 && t < 1.34 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.36, 0.43, 0.45, 0.52) + pulse(t, 1.27, 1.33, 1.35, 1.44)
        break
      }
      case 'hug': {
        const h = back(t, 0.12, 0.55) * (1 - ramp(t, 2.2, 2.65)),
          w = sin((t - 0.5) * TAU * 1.15) * pulse(t, 0.5, 0.8, 1.9, 2.3)
        p.lx = 34 * h
        p.ly = -20 * h
        p.rx = -40 * h
        p.ry = -26 * h
        p.ny = -26 * h
        p.nsx = 1 - 0.07 * h
        p.nsy = 1 + 0.045 * h
        p.hy = 26 * h
        p.hr = 0.07 * h + 0.05 * w
        p.rot = 0.035 * w
        p.nr = 0.05 * w
        p.sy = 1 - 0.03 * h
        p.sx = 1 + 0.025 * h
        p.eL = -0.14 * h
        p.eR = 0.14 * h
        p.wag = 0.04 + 0.05 * h
        p.wagS = 6
        p.eye = h > 0.4 ? 'happy' : 'open'
        p.closed =
          pulse(t, 0.18, 0.26, 0.28, 0.36) + pulse(t, 2.3, 2.38, 2.4, 2.5)
        break
      }
      case 'collect': {
        const drop = fall(t, 0.3, 0.62),
          bo = hop(t, 0.62, 0.86) * 46 + hop(t, 0.86, 1.0) * 14,
          down = ramp(t, 1.35, 1.85),
          up = back(t, 2.3, 2.8),
          d = down * (1 - clamp(up, 0, 1.06)),
          open = pulse(t, 0.22, 0.34, 1.35, 1.8)
        const g = t < 2.3 ? drop * 168 - bo : 168 * (1 - up)
        p.ny = g
        p.nr = -0.16 * pulse(t, 0.6, 0.8, 1.9, 2.3) + 0.05 * jel(t, 0.62, 5, 14)
        p.lx = -44 * open
        p.rx = 44 * open
        p.ly = 26 * open * 0 + 150 * d - 8 * open
        p.ry = 146 * d - 8 * open
        p.lx += 10 * d
        p.rx -= 14 * d
        p.hy = 58 * d + 20 * pulse(t, 0.45, 0.8, 1.4, 1.8)
        p.hr = 0.05 * d + 0.07 * pulse(t, 0.5, 0.8, 1.35, 1.7)
        p.crouch = d
        p.sy = 1 - 0.07 * d - 0.1 * jel(t, 2.8, 7, 16)
        p.sx = 1 + 0.05 * d + 0.07 * jel(t, 2.8, 7, 16)
        p.lean = -0.0 * d
        p.lookY = pulse(t, 0.42, 0.6, 2.3, 2.6)
        p.eL = -0.16 * pulse(t, 0.4, 0.55, 1.5, 2)
        p.eR = 0.16 * pulse(t, 0.4, 0.55, 1.5, 2)
        const e = pulse(t, 2.75, 2.95, 3.5, 3.8)
        p.eye = e > 0.4 ? 'happy' : 'open'
        p.ny -= 16 * e
        p.ly -= 10 * e
        p.ry -= 10 * e
        p.hr += 0.06 * e
        p.closed =
          pulse(t, 2.76, 2.83, 2.85, 2.93) +
          pulse(t, 3.56, 3.63, 3.65, 3.74) +
          blinkAt(t, 1.05)
        p.wag = 0.03 + 0.06 * e
        p.wagS = 7
        break
      }
      case 'celebrate': {
        const J = [
          [0.36, 0.92],
          [1.16, 1.76],
        ]
        let h = 0,
          sq = 0,
          v = 0,
          f = 0
        for (const [a, z] of J) {
          const q = (t - a) / (z - a)
          h += hop(t, a, z) * (a > 1 ? 1.12 : 0.85)
          if (q > 0 && q < 1) {
            v = (2 * q - 1) ** 2
            f = sin(Math.PI * q)
          }
          sq += pulse(t, a - 0.26, a - 0.09, a - 0.05, a + 0.02) * 0.8
          sq += t > z && t < z + 0.25 && a < 1 ? jel(t, z) * 0.7 : 0
        }
        const l = jel(t, 1.76)
        p.y = -300 * h
        p.sy = 1 - 0.17 * sq + 0.08 * v - 0.18 * l
        p.sx = 1 + 0.13 * sq - 0.05 * v + 0.14 * l
        p.crouch = 0.5 * sq
        p.fLr = -0.3 * f
        p.fRr = 0.3 * f
        p.fLy = p.fRy = 14 * f
        const hold = pulse(t, 0.3, 0.5, 2.7, 3.1),
          w = sin((t - 1.9) * TAU * 1.5) * pulse(t, 1.95, 2.1, 2.7, 3)
        p.ny = -46 * f - 20 * hold + 10 * sq
        p.ly = p.ry = p.ny
        p.hr = 0.07 * w + 0.05 * sin(TAU * t * 0.8) * (h > 0)
        p.rot = 0.04 * w
        p.nr = 0.1 * w
        p.wag = 0.04 + 0.06 * hold
        p.wagS = 9
        p.eye = t > 0.3 && t < 2.95 ? (h > 0 ? 'excited' : 'happy') : 'open'
        p.closed =
          pulse(t, 0.22, 0.28, 0.3, 0.38) + pulse(t, 2.88, 2.94, 2.96, 3.05)
        p.br = 0
        break
      }
      case 'sleep':
      case 'face-sleepy': {
        const s = sin(b),
          n = ramp(t, 2.4, 3.55) * (1 - ramp(t, 3.55, 3.72))
        p.br = -1.5 * s
        p.hy = 24 - 6 * s + 20 * n
        p.hr = 0.06 + 0.07 * n
        p.ny = 10 - 3 * s
        p.ly = p.ry = p.ny
        p.crouch = 0.35
        p.eL = -0.24 + 0.02 * s
        p.eR = 0.24 - 0.02 * s
        p.tail = 0.035
        p.wag = 0.015
        p.wagS = TAU / 4
        p.eye = 'sleep'
        break
      }
      case 'wake': {
        const d = 1 - ramp(t, 0.1, 0.75),
          st = pulse(t, 0.7, 1.15, 1.5, 1.85),
          l = jel(t, 1.8, 7, 17)
        p.hy = 24 * d - 26 * st
        p.hr = 0.06 * d - 0.05 * st
        p.ny = 10 * d - 30 * st
        p.ly = p.ry = p.ny
        p.lx = -14 * st
        p.rx = 14 * st
        p.crouch = 0.35 * d
        p.sy = 1 + 0.075 * st - 0.07 * l
        p.sx = 1 - 0.05 * st + 0.055 * l
        p.eL = -0.24 * d + 0.05 * st
        p.eR = 0.24 * d - 0.05 * st
        p.tail = 0.03 * d
        p.eye = t < 0.5 ? 'sleep' : t > 0.9 && t < 1.62 ? 'excited' : 'open'
        p.closed =
          pulse(t, 0.44, 0.5, 0.52, 0.72) +
          pulse(t, 0.83, 0.89, 0.91, 0.97) +
          pulse(t, 1.55, 1.61, 1.63, 1.75) +
          blinkAt(t, 2.05)
        break
      }
      case 'tail': {
        const a = pulse(t, 0.05, 0.35, 2.2, 2.7)
        p.tail = 0.085 * sin(t * TAU * 1.75) * a
        p.wag = 0.04 + 0.05 * a
        p.wagS = TAU * 1.75
        p.hr = -0.035 * sin(t * TAU * 1.75 - 0.7) * a
        p.x = 6 * sin(t * TAU * 1.75) * a
        p.lookX = 0.9 * pulse(t, 0.2, 0.5, 1.3, 1.7)
        p.closed = blinkAt(t, 1.55)
        break
      }
      case 'ears': {
        const a = pulse(t, 0.05, 0.16, 1.45, 1.9)
        p.eL =
          (0.07 +
            0.16 * sin(t * 24) * pulse(t, 0.12, 0.2, 0.55, 0.7) +
            0.16 * sin(t * 24) * pulse(t, 1, 1.08, 1.35, 1.5)) *
          a
        p.eR =
          (-0.07 -
            0.16 * sin(t * 24) * pulse(t, 0.55, 0.63, 0.95, 1.1) -
            0.16 * sin(t * 24) * pulse(t, 1, 1.08, 1.35, 1.5)) *
          a
        p.hy = -12 * a
        p.lookX =
          -0.8 * pulse(t, 0.15, 0.25, 0.5, 0.6) +
          0.8 * pulse(t, 0.6, 0.7, 1, 1.1)
        p.hr = 0.04 * p.lookX
        p.closed = blinkAt(t, 1.05)
        break
      }
      case 'face-happy': {
        const w = sin((TAU * t) / 1.5)
        p.eye = 'happy'
        p.closed = 0
        p.hr = 0.075 * w
        p.rot = 0.02 * w
        p.y = -8 * Math.abs(w)
        p.nr = 0.04 * w
        p.wag = 0.08
        p.wagS = TAU / 0.75
        break
      }
      case 'face-excited': {
        const u = Math.abs(sin((TAU * t) / 0.84))
        p.eye = 'excited'
        p.closed = 0
        p.y = -52 * u
        p.sy = 1 + 0.08 * (u - 0.55)
        p.sx = 1 - 0.07 * (u - 0.55)
        p.ny = -14 * u
        p.ly = p.ry = p.ny
        p.hr = 0.04 * sin((TAU * t) / 1.68)
        p.wag = 0.07
        p.wagS = TAU / 0.42
        p.br = 0
        break
      }
      case 'face-wink': {
        const a = pulse(t, 0.15, 0.4, 1.8, 2.25)
        p.eye = a > 0.35 ? 'wink' : 'open'
        p.closed =
          pulse(t, 0.18, 0.25, 0.27, 0.35) + pulse(t, 1.98, 2.05, 2.07, 2.16)
        p.hr = 0.13 * a
        p.hy = 6 * a
        p.eR = 0.16 * a
        p.nr = 0.05 * a
        break
      }
      case 'face-surprise': {
        const h = hop(t, 0.06, 0.42),
          l = jel(t, 0.42),
          a = pulse(t, 0.04, 0.14, 2, 2.5)
        p.y = -150 * h
        p.sy = 1 + 0.05 * (h > 0) - 0.12 * l
        p.sx = 1 - 0.04 * (h > 0) + 0.1 * l
        p.hy = -20 * a
        p.eL = 0.05 * a
        p.eR = -0.05 * a
        p.tail = -0.09 * a
        p.wag = 0.02 + 0.012 * a
        p.wagS = 22
        p.lx = 10 * a
        p.rx = -10 * a
        p.eye = a > 0.2 ? 'wide' : 'open'
        p.closed = 0
        break
      }
      case 'face-curious': {
        const w = sin((TAU * t) / 2.8)
        p.hr = 0.13 + 0.035 * w
        p.hy = -6
        p.eL = 0.12
        p.eR = -0.04
        p.lookX = 0.6
        p.lookY = -0.5
        p.eye = 'spark'
        p.closed = blinkAt(t, 2)
        break
      }
      case 'face-focus': {
        p.eye = 'focus'
        p.closed = blinkAt(t, 1.9)
        p.hy = 14 + 2 * sin((TAU * t) / 1.5)
        p.lean = 0.015
        p.ny = -6 + 3 * sin(TAU * t * 4)
        p.ly = p.ry = p.ny
        p.lx = 8
        p.rx = -8
        p.eL = -0.05
        p.eR = 0.05
        p.wag = 0.03
        p.wagS = TAU / 0.75
        p.lookY = 0.25
        break
      }
    }
    return p
  }

  // 캐릭터 시트 규칙: 비율·실루엣은 기본형 그대로, 감정은 눈 모양으로만(눈썹·입 없음). 처짐은 고개와 손이 살짝 내려가는 정도
  function slump(p, g, L) {
    const k = worn ? 1 - L : 0
    p.hy += 7 * k
    p.hr += 0.018 * k
    p.eL -= 0.055 * k
    p.eR += 0.055 * k
    p.tail += 0.02 * k
    p.ly += 7 * k
    p.ry += 7 * k
    if (g === 'a') p.ny += 7 * k
    if (p.eye === 'tired')
      p.eye = ver === 'tired' ? 'open' : p.closed > 0.62 ? 'sleep' : 'open'
    p.bw = 0
    return p
  }
  function poseCare(id, t) {
    const g = sgOf(id),
      n = id.replace(/^[bks]-/, ''),
      p = zero(),
      b = (TAU * t) / 4,
      s = sin(b),
      sd = st.side || 1
    p.eye = 'tired'
    p.bw = 1
    p.br = s
    p.wag = worn ? 0.012 : 0.035
    p.wagS = TAU / 4
    p.lookY = worn ? 0.5 : 0.15
    p.cape = 0.02
    let L = 0
    const near = (side, x, y) => {
      if (side > 0) {
        p.rx += x
        p.ry += y
      } else {
        p.lx -= x
        p.ly += y
      }
    } // 한쪽 손만 움직임. x는 바깥이 +
    if (n.startsWith('wf-')) {
      L = 0.3
      p.closed = blinkAt(t % 4, 1.6)
      p.hr = 0.02 * s
      switch (n.slice(3)) {
        case 'tired':
          p.closed =
            pulse(t, 0.5, 0.8, 1.5, 1.75) + pulse(t, 2.3, 2.6, 3.5, 3.8)
          p.hy = 5 * pulse(t, 2.2, 2.8, 3.4, 3.9)
          break
        case 'sad':
          p.lookY = 1
          p.lookX = -0.7
          p.hy = 6
          p.hr = -0.035 + 0.015 * s
          break
        case 'teary':
          p.lookY = 0.1
          p.hr = 0.012 * sin(t * 9) * pulse(t, 1.8, 2, 3, 3.2)
          break
        case 'sleepy':
          p.eye = 'sleep'
          p.closed = 0
          p.hy = 6 + 6 * s
          p.hr = 0.045
          L = 0.1
          break
        case 'squint':
          p.eye = 'excited'
          p.closed = 0
          p.hy = 3 + 2 * sin((t * TAU) / 0.6)
          break
        case 'surprise': {
          const j = hop(t, 0.05, 0.42)
          p.eye = t < 2.6 ? 'wide' : 'open'
          p.y = -46 * j
          p.closed = pulse(t, 2.52, 2.58, 2.62, 2.72)
          p.lookY = 0
          p.lfy = -50 * j
          L = 0.9
          break
        }
        case 'wink':
          p.eye = t % 2.4 > 0.25 && t % 2.4 < 1.5 ? 'wink' : 'open'
          p.closed = 0
          p.hr = 0.05 * pulse(t % 2.4, 0.2, 0.4, 1.4, 1.7)
          p.lookY = 0
          L = 0.6
          break
        case 'dizzy':
          p.eye = 'sleep'
          p.closed = 0
          p.rot = 0.022 * sin((TAU * t) / 2)
          p.hr = 0.07 * sin((TAU * t) / 2 - 0.6)
          p.hx = 9 * sin((TAU * t) / 2 - 0.6)
          break
        case 'smile':
          p.eye = 'happy'
          p.closed = 0
          p.hr = 0.045 * sin((TAU * t) / 1.5)
          L = 0.6
          p.wag = 0.035
          p.wagS = TAU / 1.5
          break
        case 'hope':
          p.eye = 'spark'
          p.lookY = -0.6
          p.hy = -4 + 3 * sin((TAU * t) / 1.5)
          L = 0.8
          p.closed = blinkAt(t % 3, 1.4)
          break
      }
      return slump(p, g, L)
    }
    switch (n.slice(3)) {
      case 'idle': {
        const h = pulse(t, 2.1, 2.6, 2.75, 3.3)
        p.closed = pulse(t, 2, 2.14, 3.1, 3.25) + blinkAt(t, 0.9)
        p.hr = 0.02 * s
        p.hy = 4 * s + 10 * h - 8 * pulse(t, 1.95, 2.15, 2.2, 2.6)
        p.sy = 1 - 0.012 * h
        p.sx = 1 + 0.006 * h
        p.ly = p.ry = p.ny = 5 * h
        if (g === 'b') {
          p.suck =
            0.6 * Math.max(0, sin(TAU * 1.5 * t)) * pulse(t, 0.2, 0.4, 1.6, 1.9)
          p.ring = 0.1 * s
        }
        break
      }
      // ----- 누르면 하는 반응
      case 'pat': {
        const a = back(t, 0.08, 0.4) * (1 - ramp(t, 2.55, 3)),
          w = sin(TAU * 1.15 * (t - 0.2))
        L = 0.6 * a
        p.hy = a * (12 + 9 * Math.abs(w))
        p.hr = 0.075 * w * a
        p.hx = 14 * w * a
        p.eL = -0.06 * a
        p.eR = 0.06 * a
        p.eye = a > 0.45 ? 'happy' : 'tired'
        p.closed =
          pulse(t, 0.1, 0.17, 0.19, 0.26) + pulse(t, 2.7, 2.77, 2.79, 2.88)
        p.bw = 1 - 0.6 * a
        p.rot = 0.018 * w * a
        p.wag = 0.012 + 0.06 * a
        p.wagS = 9
        p.lfr = 0.25 * w * a
        p.lfy = -10 * Math.abs(w) * a
        p.ring = 0.12 * w * a
        p.bdg = 0.06 * w * a
        break
      }
      case 'cheek': {
        const hit = jel(t, 0.02, 6, 17),
          r = pulse(t, 0.45, 0.7, 1.8, 2.15),
          w = sin(TAU * 3 * t) * r
        p.hr = -sd * 0.13 * hit + sd * 0.05 * r + 0.018 * w
        p.hx = -sd * 26 * hit
        p.rot = -sd * 0.03 * hit
        p.eye = t < 0.55 ? 'excited' : r > 0.3 ? 'happy' : 'tired'
        p.closed = pulse(t, 0.5, 0.55, 0.57, 0.63) + blinkAt(t, 1.95)
        near(sd, 18 * r + 7 * w, (-150 + 9 * w) * r)
        p.eL = 0.1 * hit
        p.eR = -0.1 * hit
        p.lookX = sd * 0.5 * r
        p.tail = 0.05 * hit
        L = 0.35 * r
        break
      }
      case 'ear': {
        const d = pulse(t, 0, 0.05, 1.15, 1.6),
          w = sin(TAU * 4.6 * t) * d
        p.eL = 0.34 * w + 0.2 * d
        p.eR = 0.34 * sin(TAU * 4.6 * t + 1.1) * d - 0.2 * d
        p.hr = 0.05 * sin(TAU * 4.6 * t - 0.6) * d
        p.hy = -10 * d
        p.eye = d > 0.4 ? 'excited' : 'tired'
        p.closed = pulse(t, 1.5, 1.57, 1.6, 1.7)
        p.lfr = 0.3 * w
        L = 0.6 * d
        p.sy = 1 + 0.02 * d
        p.wag = 0.03
        break
      }
      case 'belly': {
        const hit = jel(t, 0.02, 6, 16),
          a = pulse(t, 0.3, 0.6, 2.1, 2.5),
          w =
            sin(TAU * 7 * t) *
            (pulse(t, 0.65, 0.75, 1.05, 1.15) + pulse(t, 1.4, 1.5, 1.85, 1.95))
        p.sy = 1 - 0.05 * hit
        p.sx = 1 + 0.035 * hit
        p.x = 4 * w
        near(1, -52 * a, 6 * a + 2 * w)
        near(-1, -52 * a, 6 * a - 2 * w)
        p.lookY = 0.95 * a
        p.hy = 8 * a
        p.hr = 0.02 * w
        p.eye = t < 0.3 ? 'wide' : a > 0.5 ? 'open' : 'tired'
        p.closed = blinkAt(t, 1.2) + pulse(t, 2.3, 2.37, 2.39, 2.48)
        p.butt = 0.02 * w
        break
      }
      case 'tail': {
        const a = pulse(t, 0.05, 0.2, 1.5, 2),
          w = sin(TAU * 2.6 * t) * a
        p.tail = 0.17 * w - 0.05 * a
        p.butt = g === 'a' ? 0 : 0.03 * w
        p.lookX = 0.95 * pulse(t, 0.05, 0.25, 1.8, 2.1)
        p.lookY = 0.1
        p.hr = 0.09 * a - 0.03 * w
        p.hx = 12 * a
        p.eye = t > 0.1 && t < 0.75 ? 'wide' : t < 1.7 ? 'excited' : 'tired'
        p.closed =
          pulse(t, 0.68, 0.74, 0.77, 0.84) + pulse(t, 1.64, 1.7, 1.72, 1.8)
        p.eR = -0.15 * a
        p.rot = 0.018 * w
        L = 0.5 * a
        break
      }
      case 'hand': {
        const a = back(t, 0.12, 0.6) * (1 - fall(t, 2.2, 2.5)),
          q = sin(t * 24) * pulse(t, 0.8, 1.1, 2, 2.2)
        L = 0.45 * a
        if (sd > 0) {
          p.aR = a
          p.tR = 0.62 + 0.05 * q
        } else {
          p.aL = a
          p.tL = 0.62 + 0.05 * q
        }
        p.ln = 1 + 0.05 * a
        p.eye = a > 0.5 ? 'spark' : 'tired'
        p.lookY = -0.5 * a
        p.lookX = sd * 0.35 * a
        p.hr = -sd * 0.07 * a + 0.006 * q
        p.hy = -6 * a + 12 * jel(t, 2.5, 6, 14)
        p.closed = blinkAt(t, 1.4) + pulse(t, 2.18, 2.25, 2.3, 2.42)
        p.sy = 1 - 0.04 * jel(t, 2.5, 6, 14)
        break
      }
      case 'foot': {
        const a = pulse(t, 0.02, 0.15, 1.5, 1.9),
          w = sin(TAU * 3.4 * t) * a
        p.fRy = sd > 0 ? -34 * Math.max(0, w) : 0
        p.fLy = sd < 0 ? -34 * Math.max(0, w) : 0
        p.fRr = sd > 0 ? 0.3 * w : 0
        p.fLr = sd < 0 ? -0.3 * w : 0
        p.rot = -sd * 0.035 * a + 0.012 * w
        p.hr = -sd * 0.05 * a + 0.03 * w
        p.hy = -8 * a + 4 * w
        p.eye = a > 0.4 ? (t < 0.5 ? 'wide' : 'excited') : 'tired'
        p.closed =
          pulse(t, 0.44, 0.49, 0.51, 0.57) + pulse(t, 1.78, 1.85, 1.88, 1.98)
        near(1, -14 * a, -24 * a)
        near(-1, -14 * a, -24 * a)
        L = 0.65 * a
        p.wag = 0.03 + 0.03 * a
        p.wagS = 8
        break
      }
      case 'cheer': {
        const a = back(t, 0.1, 0.4) * (1 - ramp(t, 2.35, 3.1)),
          pre = pulse(t, 0.3, 0.5, 0.55, 0.64),
          h = hop(t, 0.62, 1.14),
          l = jel(t, 1.14),
          d = pulse(t, 2.7, 3.05, 3.3, 3.9),
          w = sin(TAU * 1.7 * (t - 1.2)) * pulse(t, 1.3, 1.5, 2.1, 2.4)
        L = clamp(a, 0, 1)
        p.y = -150 * h
        p.sy = 1 - 0.13 * pre + 0.05 * (h > 0) - 0.13 * l - 0.035 * d
        p.sx = 1 + 0.1 * pre - 0.04 * (h > 0) + 0.1 * l + 0.02 * d
        const u = pulse(t, 0.58, 0.78, 2.3, 2.75)
        if (g === 'a') {
          p.aL = u
          p.ny = -24 * (h > 0) * h
          p.ry = p.ny
        } else {
          p.aL = p.aR = u
        }
        p.tL = 0.56 - 0.2 * w
        p.tR = 0.56 + 0.2 * w
        p.eye = t > 0.2 && t < 2.5 ? (h > 0 ? 'excited' : 'spark') : 'tired'
        p.lookY = t < 2.4 ? -0.4 : 0.6
        p.hr = 0.06 * w
        p.rot = 0.02 * w
        p.closed =
          pulse(t, 0.14, 0.2, 0.22, 0.3) +
          pulse(t, 2.4, 2.5, 2.6, 2.75) +
          pulse(t, 3, 3.15, 3.5, 3.65)
        p.hy = 14 * d
        p.bw = 1 - 0.7 * L
        p.wag = 0.012 + 0.06 * a
        p.wagS = 10
        p.cape = 0.02 + 0.6 * pulse(t, 0.62, 0.75, 1.3, 2)
        p.fLr = -0.25 * (h > 0)
        p.fRr = 0.25 * (h > 0)
        p.lfy = -70 * h
        p.lfr = 0.4 * h
        break
      }
      // ----- 혼자 하는 동작
      case 'sigh': {
        const i = pulse(t, 0.2, 1.05, 1.15, 1.6),
          o = pulse(t, 1.25, 1.8, 2.2, 3.1)
        L = 0.7 * i
        p.hy = -10 * i + 13 * o
        p.sy = 1 + 0.03 * i - 0.022 * o
        p.sx = 1 - 0.01 * i + 0.011 * o
        p.ly = p.ry = -10 * i + 14 * o
        p.ny = -10 * i + 14 * o
        p.closed = pulse(t, 0.95, 1.2, 2.4, 2.7)
        p.hr = 0.04 * o
        p.lookY = -0.4 * i + 0.5 * o
        p.tail = -0.03 * i + 0.02 * o
        break
      }
      case 'sneeze': {
        const i =
            pulse(t, 0.25, 0.6, 0.7, 0.8) * 0.55 +
            pulse(t, 0.8, 1.15, 1.2, 1.27),
          x = jel(t, 1.27, 5, 15),
          q = sin(TAU * 3 * t) * pulse(t, 2, 2.1, 2.5, 2.6)
        L = 0.5 * i
        p.hy = -16 * i + 30 * x + 5 * q
        p.hr = -0.07 * i + 0.05 * x
        p.sy = 1 + 0.035 * i - 0.07 * x
        p.sx = 1 - 0.012 * i + 0.04 * x
        p.x = -12 * x
        p.eye =
          t < 0.3
            ? 'tired'
            : t < 1.27
              ? 'squeeze'
              : t < 1.65
                ? 'excited'
                : 'open'
        if (p.eye === 'squeeze') {
          p.eye = 'tired'
          p.closed = 0.55 * i
        } else p.closed = pulse(t, 1.6, 1.67, 1.69, 1.78) + blinkAt(t, 2.6)
        p.lfy = -60 * hop(t, 1.27, 1.8)
        p.lfr = 0.6 * hop(t, 1.27, 1.8)
        p.eL = 0.14 * x
        p.eR = -0.14 * x
        p.tail = 0.09 * x
        p.cape = 0.02 + 0.4 * pulse(t, 1.27, 1.32, 1.45, 2)
        p.ly = p.ry = -18 * i + 20 * x
        p.ny = -12 * i + 14 * x
        p.ring = 0.3 * x
        p.bdg = 0.12 * x
        break
      }
      case 'yawn': {
        const a = pulse(t, 0.3, 1, 1.9, 2.5),
          q = sin(t * 22) * pulse(t, 1, 1.2, 1.7, 1.9)
        L = 0.7 * a
        p.hy = -16 * a
        p.hr = sd * 0.1 * a
        p.hx = -sd * 8 * a
        p.sy = 1 + 0.045 * a
        p.sx = 1 - 0.012 * a
        near(sd, -24 * a, -128 * a + 2 * q)
        p.eye = a > 0.35 ? 'sleep' : 'tired'
        p.closed = pulse(t, 2.42, 2.5, 2.52, 2.62)
        p.eL = -0.1 * a + 0.02 * q
        p.eR = 0.1 * a + 0.02 * q
        p.tail = -0.06 * a
        break
      }
      case 'scratch': {
        const a = pulse(t, 0.12, 0.4, 1.9, 2.3),
          w = sin(TAU * 5 * t) * a
        near(sd, (26 + 15 * w) * a, (-158 + 13 * w) * a)
        p[sd > 0 ? 'rr' : 'lr'] = 0.2 * w
        p.hr = sd * 0.09 * a + 0.022 * w
        p.hx = sd * 8 * a
        p.eye = a > 0.4 ? (t < 1.3 ? 'excited' : 'happy') : 'tired'
        p.closed =
          pulse(t, 1.24, 1.3, 1.32, 1.39) + pulse(t, 2.1, 2.17, 2.19, 2.28)
        p[sd > 0 ? 'eR' : 'eL'] = 0.12 * w
        p.lfr = 0.12 * w
        L = 0.4 * a
        p.wag = 0.03
        p.wagS = 8
        break
      }
      case 'shake': {
        const pre = pulse(t, 0.1, 0.35, 0.42, 0.5),
          a = pulse(t, 0.42, 0.52, 1.35, 1.6),
          w = sin(TAU * 6 * t) * a,
          z = pulse(t, 1.6, 1.8, 2.7, 3.05),
          v = sin(TAU * 1.3 * t)
        L = 0.8 * a
        p.sy = 1 - 0.07 * pre + 0.02 * a
        p.sx = 1 + 0.05 * pre
        p.rot = 0.045 * w + 0.028 * v * z
        p.x = 9 * w
        p.hr = -0.085 * w + 0.08 * sin(TAU * 1.3 * t - 0.6) * z
        p.hx = 10 * sin(TAU * 1.3 * t - 0.6) * z
        p.tail = 0.09 * w
        p.nr = 0.05 * w
        p.eL = -0.12 * w
        p.eR = -0.12 * w
        p.eye = a > 0.3 ? 'excited' : z > 0.25 ? 'sleep' : 'tired'
        p.closed = pulse(t, 2.86, 2.94, 2.96, 3.06)
        p.bdg = 0.12 * w
        p.ring = 0.3 * w
        p.cape = 0.02 + 0.35 * a
        p.lfr = 0.4 * w
        p.lfy = -26 * a
        break
      }
      case 'nod': {
        const d = ramp(t, 0.3, 2.1) * (1 - ramp(t, 2.12, 2.24)),
          k = pulse(t, 2.12, 2.2, 2.75, 3.2),
          l = jel(t, 2.14, 5, 16)
        L = 0.75 * k
        p.hy = 24 * d - 14 * l * 0.8
        p.hr = 0.1 * d
        p.sy = 1 - 0.01 * d + 0.02 * k
        p.eye =
          t < 2.12 ? (t > 0.7 ? 'sleep' : 'tired') : t < 2.95 ? 'wide' : 'tired'
        p.closed =
          t < 0.7
            ? ramp(t, 0.45, 0.7)
            : pulse(t, 2.86, 2.93, 2.96, 3.05) + pulse(t, 3.3, 3.38, 3.42, 3.52)
        p.eL = -0.04 * d + 0.1 * k
        p.eR = 0.04 * d - 0.1 * k
        p.lookX = k * sin(t * 7) * 0.6
        p.lookY = k > 0.3 ? 0 : 0.3
        p.lfy = -24 * l * (l > 0)
        break
      }
      case 'flop': {
        const u = back(t, 0.15, 0.6) * (1 - fall(t, 0.95, 1.2)),
          l = jel(t, 1.2, 5.5, 15),
          z = pulse(t, 1.6, 1.9, 2.4, 2.9)
        L = 0.85 * clamp(u)
        p.y = -34 * u
        p.sy = 1 + 0.05 * u - 0.12 * l - 0.008 * z
        p.sx = 1 - 0.02 * u + 0.08 * l + 0.004 * z
        p.rot = 0.02 * sin(t * 17) * pulse(t, 0.55, 0.65, 0.9, 1)
        p.hy = 22 * l + 8 * z
        p.eye =
          t < 0.95 && t > 0.2
            ? 'spark'
            : t < 1.75 && t > 1.18
              ? 'excited'
              : 'tired'
        p.closed = pulse(t, 1.68, 1.76, 2.3, 2.5)
        p.fLr = -0.22 * l
        p.fRr = 0.22 * l
        p.fLx = -16 * Math.max(0, l)
        p.fRx = 16 * Math.max(0, l)
        p.eL = -0.2 * l
        p.eR = 0.2 * l
        p.lx = -14 * l
        p.rx = 14 * l
        p.ly = p.ry = 16 * l
        p.ny = 16 * l
        p.cape = 0.02 + 0.5 * pulse(t, 0.95, 1.1, 1.25, 1.8)
        p.lfy = -46 * hop(t, 1.2, 1.65)
        p.tail = 0.06 * l
        break
      }
      case 'cry': {
        const q = (TAU * t) / 0.8,
          u =
            Math.max(0, sin(q)) * pulse(t, 0.1, 0.3, 1.7, 2) +
            0.6 * Math.max(0, sin(q)) * pulse(t, 2.4, 2.5, 2.9, 3.1)
        p.eye = 'sleep'
        p.hy = 5 - 8 * u
        p.sy = 1 + 0.016 * u
        p.ly = p.ry = -12 * u
        near(1, -22, 0)
        near(-1, -22, 0)
        p.closed = blinkAt(t, 1.9)
        p.hr = -0.03 + 0.02 * sin((TAU * t) / 3.2)
        p.lookY = 0.2
        p.ring = 0.08 * sin(q)
        p.br = 0
        break
      }
      case 'wash': {
        const a = back(t, 0.15, 0.55) * (1 - ramp(t, 2.85, 3.25)),
          w = sin(TAU * 1.5 * (t - 0.5)) * pulse(t, 0.55, 0.75, 2.6, 2.9)
        L = 0.55 * a
        if (g === 'a') {
          p.aL = a
          p.nr = 0.05 * w
        } else {
          p.aL = p.aR = a
        }
        p.tL = 0.5 - 0.14 * w
        p.tR = 0.5 + 0.14 * w
        p.eye = a > 0.4 ? 'spark' : 'tired'
        p.lookY = -0.7 * a
        p.hr = 0.05 * w
        p.rot = 0.018 * w
        p.hy = -10 * a
        p.closed = blinkAt(t, 1.6) + pulse(t, 2.95, 3.02, 3.05, 3.14)
        p.wag = 0.012 + 0.03 * a
        p.wagS = 8
        p.y = -10 * Math.abs(w)
        break
      }
    }
    return slump(p, g, L)
  }
  // 버전(건강·지침·꼬질)은 행동과 별개로 마지막에 얹음: 같은 id가 모든 버전에서 똑같이 움직임
  // 지침: 뜬 눈이 걱정 눈썹·반짝 눈(weary)으로 바뀌고 귀·고개·손이 처짐 / 꼬질: 얼룩·나뭇잎과 살짝 처진 자세
  let ver = 'well',
    worn = false
  const CARE = /(^|-)wr-|face-(tired|sad|teary|squint|dizzy|smile|hope)$/,
    TIRED = /(^|-)tired$/
  function droop(p, g, k) {
    p.hy += 16 * k
    p.hr += 0.04 * k
    p.eL -= 0.27 * k
    p.eR += 0.26 * k
    p.tail += 0.06 * k
    p.sy *= 1 - 0.025 * k
    p.sx *= 1 + 0.014 * k
    const h = 28 * k * (1 - p.nt)
    p.ly += h
    p.ry += h
    if (g === 'a') p.ny += h
    p.wag *= 1 - 0.4 * k
    p.lookY += 0.2 * k
  }
  function pose(id, t) {
    let p
    const g = sgOf(id),
      act = TIRED.test(id) && !/face-/.test(id),
      care = CARE.test(id)
    if (care) p = poseCare(id.replace('face-', 'wf-'), t)
    else {
      p = raw(id, t)
      if (p.nt < 0.01 && !act) slump(p, g, 0.35)
      if (worn && !act) p.wag *= 0.75
    }
    if (/face-tired$/.test(id)) {
      droop(p, g, 1)
      p.eye = 'weary'
    } else if (ver === 'tired' && !act) {
      droop(p, g, /idle$|face-(base|sad|teary)$/.test(id) ? 1 : 0.72)
      if (p.eye === 'open') p.eye = 'weary'
    }
    p.dirt = worn ? 1 : 0
    return p
  }

  /* ---------- 상태 + 관성(꼬리·귀·머리는 한 박자 늦게) ---------- */
  const spring = (k, c) => ({
    k,
    c,
    p: 0,
    v: 0,
    step(t, d) {
      this.v += ((t - this.p) * this.k - this.v * this.c) * d
      this.p += this.v * d
    },
  })
  const springs = () => ({
    tail: spring(70, 6),
    eL: spring(210, 11),
    eR: spring(180, 10),
    hy: spring(260, 20),
    hr: spring(200, 18),
    cape: spring(46, 7.5),
    bdg: spring(150, 9),
    mL: spring(170, 13),
    mR: spring(170, 13),
  })
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
  const st = {
    id: 'idle',
    view: 'well',
    side: 1,
    auto: false,
    wraps: 0,
    t: 0,
    life: 0,
    flow: 0,
    playing: !calm,
    speed: 1,
    loop: false,
    rig: false,
    shadow: true,
    solo: 'all',
    f: 1,
    bg: 'cream',
  }
  // 상태마다 자세와 관성을 따로 기억한다
  const V = {}
  for (const k of ['well', 'tired', 'worn'])
    V[k] = { k, S: springs(), px: 0, py: 0, from: null }
  let P,
    S,
    px = 0,
    py = 0
  const pick = (v) => {
      P = v.P
      S = v.S
      ver = v.k
      worn = ver === 'worn'
    },
    act = () => V[st.view]
  for (const v of [V.worn, V.tired, V.well]) {
    pick(v)
    v.P = pose('idle', 0)
    pick(v)
  }
  // 상태마다 기본으로 하고 있는 동작. 한 번만 하는 동작이 끝나면 여기로 돌아간다
  const idleOf = (g) =>
      (g === 'a' ? '' : g + '-') +
      ({ worn: 'wr-idle', tired: 'tired' }[st.view] || 'idle'),
    isIdle = (id) => id === idleOf(sgOf(id))
  const look = { x: 0, y: 0, tx: 0, ty: 0, hold: 0 }
  function sim(d) {
    st.life += d
    st.f += d / 0.2
    const v = act()
    pick(v)
    px = v.px
    py = v.py
    simOne(d, v)
    v.P = P
    v.px = px
    v.py = py
    if (st.f >= 1) for (const k in V) V[k].from = null
  }
  function simOne(d, v) {
    let q = pose(st.id, st.t)
    if (v.from) {
      const f = ramp(st.f, 0, 1)
      for (const k in q)
        if (typeof q[k] === 'number') q[k] = mix(v.from[k], q[k], f)
    }
    const vy = clamp((q.y - py) / d / 2600, -0.6, 0.6),
      vx = clamp((q.x - px) / d / 2600, -0.4, 0.4)
    py = q.y
    px = q.x
    S.tail.step(clamp(q.tail - vy * 0.24 - vx * 0.2, -0.15, 0.085), d)
    S.eL.step(clamp(q.eL - vy * 0.5 - vx * 0.35, -0.34, 0.3), d)
    S.eR.step(clamp(q.eR + vy * 0.5 - vx * 0.35, -0.3, 0.34), d)
    S.hy.step(q.hy - vy * 34, d)
    S.hr.step(q.hr, d)
    S.cape.step(clamp(q.cape + vy * 0.9, -0.02, 1.15), d)
    S.mL.step(q.tL * clamp(q.aL) - vy * 0.5 * clamp(q.aL), d)
    S.mR.step(q.tR * clamp(q.aR) - vy * 0.5 * clamp(q.aR), d)
    S.bdg.step(clamp(q.bdg - vx * 0.6, -0.3, 0.3), d)
    st.flow += d * (2 + 9 * clamp(S.cape.p))
    P = q
  }
  function advance(d) {
    const m = ALL[st.id]
    while (d > 1e-6) {
      const s = Math.min(d, 1 / 120)
      d -= s
      st.t += s
      if (st.t >= m[1]) {
        if (m[2] || st.loop) {
          st.t %= m[1]
          emit('moa:loop')
          if (st.auto && !st.loop && isIdle(st.id) && ++st.wraps >= 2) {
            whim()
            return
          }
        } else {
          emit('moa:complete')
          play(idleOf(sgOf(st.id)))
          return
        }
      }
      sim(s)
    }
  }
  const emit = (n) =>
    stageEl.dispatchEvent(new CustomEvent(n, { detail: { id: st.id } }))
  function play(id) {
    if (!ALL[id]) return
    const same = sgOf(id) === sgOf(st.id),
      v = act()
    v.from = same ? { ...v.P } : null
    st.f = 0
    st.wraps = 0
    st.id = id
    st.t = 0
    st.playing = true
    emit('moa:motion')
  }
  // 상태 바꾸기: 하던 행동은 그대로 이어짐
  function setView(w) {
    if (w === st.view) return
    const a = act(),
      P0 = { ...a.P },
      was = isIdle(st.id)
    st.view = w
    const v = act()
    for (const k in v.S) {
      v.S[k].p = a.S[k].p
      v.S[k].v = a.S[k].v
    }
    v.px = a.px
    v.py = a.py
    v.P = { ...P0 }
    pick(v)
    if (was) play(idleOf(sgOf(st.id)))
    v.from = { ...P0 }
    st.f = 0
    if (!st.playing) seek(st.t)
  }
  function seek(t) {
    t = clamp(+t || 0, 0, ALL[st.id][1] - 0.001)
    st.playing = false
    const v = act()
    v.from = null
    v.px = v.py = 0
    for (const k in v.S) v.S[k].p = v.S[k].v = 0
    st.life = st.flow = 0
    st.t = 0
    const n = Math.ceil(t * 120)
    for (let i = 0; i < n; i++) {
      st.t = (t * (i + 1)) / n
      sim(t / n)
    }
    if (!n) sim(1 / 120)
  }

  /* ---------- WebGL 메시 ---------- */
  const N = 34,
    gl = gc.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    })
  let uR,
    uC,
    tex = {},
    eyeTex,
    W = 1,
    H = 1,
    D = 1,
    U = 1,
    CX = 0,
    GY = 0
  const pos = new Float32Array((N + 1) * (N + 1) * 4)
  const eyeC = document.createElement('canvas')
  eyeC.width = eyeC.height = 512
  const ec = eyeC.getContext('2d')
  const EA = [262, 420, 440, 320],
    EY = [250, 410, 470, 340]
  let EB = EA
  function initGL() {
    const sh = (t, s) => {
        const o = gl.createShader(t)
        gl.shaderSource(o, s)
        gl.compileShader(o)
        return o
      },
      g = gl.createProgram()
    gl.attachShader(
      g,
      sh(
        gl.VERTEX_SHADER,
        'attribute vec4 a;uniform vec2 r;varying vec2 u;void main(){u=a.zw;gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0,1);}',
      ),
    )
    gl.attachShader(
      g,
      sh(
        gl.FRAGMENT_SHADER,
        'precision mediump float;varying vec2 u;uniform sampler2D s;uniform float c;void main(){gl_FragColor=texture2D(s,u)*c;}',
      ),
    )
    gl.bindAttribLocation(g, 0, 'a')
    gl.linkProgram(g)
    gl.useProgram(g)
    uR = gl.getUniformLocation(g, 'r')
    uC = gl.getUniformLocation(g, 'c')
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
    const id = []
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + N + 1
        id.push(a, a + 1, b, b, a + 1, b + 1)
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW)
    gl.enable(gl.BLEND)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  }
  function mkTex(src) {
    const t = gl.createTexture(),
      c = document.createElement('canvas'),
      p = (v) => 2 ** Math.ceil(Math.log2(v))
    c.width = p(src.width)
    c.height = p(src.height)
    const g = c.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.drawImage(src, 0, 0, c.width, c.height)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    )
    return t
  }
  // 그림자 효과(파츠와 별개): 파츠 실루엣을 흐려서 아래 파츠에 곱하기로 얹음
  const SP = 110
  function mkShade(src) {
    const s = 0.2,
      c = document.createElement('canvas')
    c.width = Math.round((src.width + SP * 2) * s)
    c.height = Math.round((src.height + SP * 2) * s)
    const g = c.getContext('2d'),
      w = src.width * s,
      h = src.height * s,
      n = 90
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        r = Math.sqrt(-2 * Math.log(1 - (i + 0.5) / n)) * 26 * s
      g.globalAlpha = 1 / (i + 1)
      g.globalCompositeOperation = 'source-over'
      const t = mkShade.t || (mkShade.t = document.createElement('canvas'))
      if (!i) {
        t.width = c.width
        t.height = c.height
      }
      const q = t.getContext('2d')
      q.globalCompositeOperation = 'lighter'
      q.globalAlpha = 1 / n
      q.drawImage(src, SP * s + cos(a) * r, SP * s + sin(a) * r, w, h)
    }
    g.globalAlpha = 1
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(mkShade.t, 0, 0)
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = '#dc7f3e'
    g.fillRect(0, 0, c.width, c.height)
    return mkTex(c)
  }
  function mesh(t, b, f, c = 1, atop) {
    let n = 0
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          v = j / N,
          p = f(b[0] + b[2] * u, b[1] + b[3] * v)
        pos[n++] = p[0]
        pos[n++] = p[1]
        pos[n++] = u
        pos[n++] = v
      }
    gl.blendFunc(atop ? gl.DST_COLOR : gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform1f(uC, c)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos)
    gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0)
  }

  /* ---------- 파츠별 변형 ---------- */
  const OX = 468,
    OY = 1178
  const root = (x, y) => {
    x = (x - OX) * P.sx
    y = (y - OY) * P.sy
    x -= y * P.lean
    ;[x, y] = rot(x, y, 0, 0, P.rot)
    return [CX + (x + P.x) * U, GY + (y + P.y) * U]
  }
  const upY = (y) => P.crouch * 26 * clamp((1165 - y) / 330) // 웅크리면 윗몸이 내려앉음
  const LX = () => clamp(P.lookX + look.x, -1, 1),
    LY = () => clamp(P.lookY + look.y, -1, 1)
  // 귀: 밑동은 머리에 붙어 있고 끝으로 갈수록 더 휨
  const ear = (x, y, a, px, py) => {
    const w = clamp((py - y) / 300, 0, 1)
    ;[x, y] = rot(x, y, px, py, a * (0.45 + 0.75 * w))
    ;[x, y] = rot(x - LX() * 5, y - LY() * 4, 470, 885, S.hr.p)
    return root(x + P.hx, y + S.hy.p - P.br * 3.5 + P.crouch * 26)
  }
  const G = {
    tail: (x, y) => {
      const d = clamp(Math.hypot(x - 770, y - 1090) / 680, 0, 1.15),
        a =
          S.tail.p * d * (0.7 + 0.5 * d) +
          sin(st.life * P.wagS - d * 1.9) * P.wag * d
      return root(...rot(x, y, 770, 1090, a))
    },
    body: (x, y) => {
      const w = bump(x, y, 470, 985, 200),
        c = P.crouch
      return root(
        x + (x - 470) * (0.02 * P.br * w + 0.05 * c * w),
        y - P.br * 2.5 * w + upY(y),
      )
    },
    footL: (x, y) => {
      const p = rot(x, y, 355, 1135, P.fLr)
      return root(p[0] + P.fLx, p[1] + P.fLy)
    },
    footR: (x, y) => {
      const p = rot(x, y, 597, 1138, P.fRr)
      return root(p[0] + P.fRx, p[1] + P.fRy)
    },
    head: (x, y) => {
      const f = bump(x, y, 470, 620, 300)
      x += LX() * 17 * f
      y += LY() * 13 * f
      ;[x, y] = rot(x, y, 470, 885, S.hr.p)
      return root(x + P.hx, y + S.hy.p - P.br * 3.5 + P.crouch * 26)
    },
    earL: (x, y) => ear(x, y, S.eL.p, 325, 375),
    earR: (x, y) => ear(x, y, S.eR.p, 665, 385),
    nut: (x, y) => {
      x = 470 + (x - 470) * P.nsx
      y = 880 + (y - 880) * P.nsy
      ;[x, y] = rot(x, y, 470, 890, P.nr)
      return root(x + P.nx, y + P.ny - P.br * 2.5 + P.crouch * 20)
    },
    handL: (x, y) => {
      ;[x, y] = rot(x, y, 265, 908, P.lr)
      const d = tipD(0)
      return root(x + P.lx + d[0], y + P.ly + d[1] - P.br * 2.5 + P.crouch * 20)
    },
    handR: (x, y) => {
      ;[x, y] = rot(x, y, 650, 917, P.rr)
      const d = tipD(1)
      return root(x + P.rx + d[0], y + P.ry + d[1] - P.br * 2.5 + P.crouch * 20)
    },
  }
  // 손이 몸에서 멀어지면 어깨까지 털 팔이 이어짐 (어깨 끝은 몸에 스며듦)
  // 팔: 밑동은 어깨에, 손끝으로 갈수록 늦게 따라오며 살짝 휨. 들지 않을 땐 짧게 접혀 손과 겹침
  const armAt = (i, x, y) => {
    const c = cf(),
      sd = i ? 1 : -1,
      a = i ? P.aR : P.aL,
      m = i ? S.mR : S.mL,
      hx = c.H[i * 2],
      hy = c.H[i * 2 + 1],
      s = c.hs,
      L = 120 * s * mix(0.6, 1.12 * P.ln, a),
      v = (900 - y) / 120,
      e = ramp(a, 0, 0.8)
    const [u, w] = rot(
      (x - 470) * s,
      -clamp(v) * L -
        Math.max(0, v - 1) * 120 * s -
        Math.min(0, v) * 120 * s * 0.86,
      0,
      0,
      sd * (m.p - 0.06 * clamp(a) * v) -
        sd * clamp(m.v * 0.035, -0.22, 0.22) * v,
    )
    return [
      mix(hx, c.E[i], e) + u,
      mix(hy + 72 * s, c.E[2], e) + w - P.br * 2.5 + P.crouch * 20,
    ]
  }
  const mittL = (x, y) => root(...armAt(0, x, y)),
    mittR = (x, y) => root(...armAt(1, x, y))
  const tipD = (i) => {
    if ((i ? P.aR : P.aL) < 0.001) return [0, 0]
    const c = cf(),
      p = armAt(i, 470, 780)
    return [
      p[0] - c.H[i * 2],
      p[1] - c.H[i * 2 + 1] + P.br * 2.5 - P.crouch * 20,
    ]
  }
  Object.assign(G, { mittL, mittR })
  // mid가 있으면 연필 → 오른손 → 기입장 → 왼손 순서로 겹침
  function hands(on, sh, gL, gR, mid, pen) {
    if (mid) pen()
    for (const [i, k, g] of [
      [1, 'R', gR],
      [0, 'L', gL],
    ]) {
      if (mid && !i) mid()
      const a = i ? P.aR : P.aL,
        b = 1 - ramp(a, 0.16, 0.4),
        m = ramp(a, 0.02, 0.2),
        fn = cur()
      if (m > 0 && on('hand' + k)) {
        sh('mitt' + k, 8, 0.42 * m)
        mesh(tex.mitt, A.mitt, fn['mitt' + k], m)
        dirty('mitt', 'mitt' + k, m)
      }
      if (b > 0) {
        sh('hand' + k, g, 0.42 * b)
        if (on('hand' + k)) {
          mesh(tex['hand' + k], A['hand' + k], fn['hand' + k], b)
          dirty('hand' + k, 'hand' + k, b)
        }
      }
    }
  }
  // ---------- 아기·꼬마: 기본형 모아와 똑같은 파츠, 다른 비율 ----------
  const mk = (c) => {
    const HD = c.HD,
      BP = { L: [c.Lx, c.Ly], R: [c.Rx, c.Ly] }
    const headB = (x, y) => {
      x = 470 + (x - 470) * c.hx
      y = 885 + (y - 885) * c.hy
      ;[x, y] = rot(x, y, 470, 850, S.hr.p)
      return root(x + P.hx, y + HD + S.hy.p * 0.8 - P.br * 3 + P.crouch * 14)
    }
    const earB = (x, y, a, px, py) => {
      const w = clamp((py - y) / 300, 0, 1)
      x = px + (x - px) * c.es
      y = py - c.ed + (y - py) * c.es
      ;[x, y] = rot(x, y, px, py, a * (0.45 + 0.75 * w))
      return headB(x - LX() * 5, y - LY() * 4)
    }
    const faceB = (x, y) => {
      const f = bump(x, y, 470, 600, 300)
      return [x + LX() * 17 * f, y + c.w * f + LY() * 13 * f]
    }
    const partB = (k, ox, oy, cx, cy, s, a, dx, dy) => (x, y) => {
      ;[x, y] = rot((x - ox) * s, (y - oy) * s, 0, 0, a)
      return root(cx + x + dx, cy + y + dy)
    }
    return {
      BP,
      tail: (x, y) => {
        x = c.tx + (x - 770) * c.ts
        y = 1126 + (y - 1118) * c.ts
        const d = clamp(Math.hypot(x - 715, y - 1100) / 520, 0, 1.15),
          a =
            (S.tail.p + P.butt * 0.8) * d * (0.7 + 0.5 * d) +
            sin(st.life * P.wagS - d * 1.9) * P.wag * d
        return root(...rot(x, y, 715, 1100, a))
      },
      body: (x, y) => {
        x = 470 + (x - 468) * c.bx
        y = 1152 + (y - 1149) * c.by
        const w = bump(x, y, 470, 1060, 170)
        x += (x - 470) * 0.025 * P.br * w
        y -= P.br * 3 * w
        return root(x + P.butt * 150 * clamp((1160 - y) / 200), y)
      },
      earL: (x, y) => earB(x, y, S.eL.p, 325, 385),
      earR: (x, y) => earB(x, y, S.eR.p, 665, 395),
      head: (x, y) => headB(...faceB(x, y)),
      pac: (x, y) => {
        const k = 1 - 0.07 * P.suck
        x = 474 + (x - 480) * c.pk * (1 + 0.03 * P.suck)
        y = c.py + (y - 930) * c.pk * k
        return headB(x + LX() * 18, y - 6 * P.suck + LY() * 13)
      },
      ring: (x, y) => {
        ;[x, y] = rot(x, y, 480, 948, P.ring)
        return headB(
          474 + (x - 480) * c.pk + LX() * 18,
          c.py + (y - 930) * c.pk - 8 * P.suck + LY() * 13,
        )
      },
      handL: (x, y) =>
        partB(
          'L',
          265,
          908,
          ...BP.L,
          c.hs,
          P.lr,
          P.lx + tipD(0)[0],
          P.ly + tipD(0)[1],
        )(x, y),
      handR: (x, y) =>
        partB(
          'R',
          650,
          917,
          ...BP.R,
          c.hs,
          P.rr,
          P.rx + tipD(1)[0],
          P.ry + tipD(1)[1],
        )(x, y),
      mittL,
      mittR,
      footL: (x, y) =>
        partB(
          'l',
          355,
          1135,
          c.Fl,
          1140,
          c.fs,
          P.fLr - 0.1,
          P.fLx,
          P.fLy,
        )(x, y),
      footR: (x, y) =>
        partB(
          'r',
          597,
          1138,
          c.Fr,
          1142,
          c.fs,
          P.fRr + 0.1,
          P.fRx,
          P.fRy,
        )(x, y),
      // 망토: 목에서 멀수록 크게 떠오르고, 물결이 끝으로 흘러감
      cape: (x, y) => {
        const C = S.cape.p,
          wr = ramp(x, 500, 760),
          wl = 1 - ramp(x, 230, 420),
          dr = Math.hypot(x - 640, y - 890),
          d = clamp(dr / 480, 0, 1.1),
          q = st.flow - d * 4.6,
          k = clamp(C)
        if (wr > 0) {
          const g = 1 + 0.16 * k * d
          let u = 640 + (x - 640) * g,
            v = 890 + (y - 890) * g
          ;[u, v] = rot(
            u,
            v,
            640,
            890,
            -C * (0.34 + 0.3 * d) * ramp(dr, 0, 260) -
              (0.012 + 0.055 * k) * d * (1 + sin(q)),
          )
          x = mix(x, u, wr)
          y = mix(y, v, wr)
        }
        if (wl > 0) {
          const [u, v] = rot(
            x,
            y,
            300,
            880,
            (C * 0.26 + (0.008 + 0.03 * k) * (1 + sin(q + 1))) *
              ramp(y, 890, 1100),
          )
          x = mix(x, u, wl)
          y = mix(y, v, wl)
        }
        return root(x, Math.min(y, 1176) - P.br * 2 * (1 - d))
      },
      collar: (x, y) =>
        root(
          x + (x - 470) * 0.012 * P.br + P.hx * 0.3,
          y - P.br * 3 + S.hy.p * 0.25,
        ),
      badge: (x, y) => {
        ;[x, y] = rot(
          470 + (x - 470) * 0.92,
          952 + (y - 940) * 0.92,
          470,
          950,
          S.bdg.p - S.hr.p * 0.35,
        )
        return root(x + P.hx * 0.3, y - P.br * 3 + S.hy.p * 0.25)
      },
      band: (x, y) =>
        root(
          470 + (x - 470) * 0.87 + P.hx * 0.3,
          y + 10 - P.br * 3 + S.hy.p * 0.25,
        ),
      bow: (x, y) => {
        const f = 1 + 0.05 * Math.abs(S.bdg.p) * (Math.abs(x - 470) / 140)
        ;[x, y] = rot(
          470 + (x - 470) * 0.93 * f,
          (y - 950) * 0.93 + 958,
          470,
          958,
          S.bdg.p + S.hr.p * 0.45,
        )
        return root(x + P.hx * 0.35, y - P.br * 3 + S.hy.p * 0.4)
      },
      bowT: (x, y) => {
        const v = clamp((y - 960) / 110)
        ;[x, y] = rot(
          470 + (x - 470) * (0.93 + 0.1 * v * Math.abs(S.bdg.v) * 0.2),
          (y - 950) * 0.93 + 958,
          470,
          958,
          S.bdg.p * (1 + 0.5 * v) -
            S.bdg.v * 0.05 * v +
            S.hr.p * 0.45 +
            0.025 * v * sin(st.life * 1.7),
        )
        return root(x + P.hx * 0.35, y - P.br * 3 + S.hy.p * 0.4)
      },
      note: (x, y) => {
        const k = 0.92 * Math.max(0.01, P.nt)
        ;[x, y] = rot(
          470 + (x - 470) * k,
          1050 + (y - 1022) * k,
          470,
          1050,
          -0.045,
        )
        return root(x - 6, y + 30 * (1 - clamp(P.nt)) - P.br * 2)
      },
      pen: (x, y) => {
        const k = 1.12 * clamp(P.nt)
        ;[x, y] = rot((x - 470) * k, (y - 925) * k, 0, 0, 0.52 + P.pd)
        return root(c.Rx + P.rx - 14 + x, c.Ly + P.ry - 8 + y)
      },
      coin: (x, y) => {
        let k = cos(P.cs)
        k = Math.sign(k || 1) * Math.max(0.14, Math.abs(k))
        if (k < 0) k = -k
        const s = 0.92 * Math.max(0.01, P.cn)
        return root(462 + (x - 470) * k * s, 962 + (y - 960) * s + P.cy)
      },
    }
  }
  const GB = mk(CF.b),
    GK = mk(CF.k),
    GS = mk(CF.s),
    cur = () => ({ b: GB, k: GK, s: GS, a: G })[sgOf(st.id)]
  const dirty = (k, g = k, c = 1) => {
    if (P.dirt > 0.01 && tex['d_' + k])
      mesh(tex['d_' + k], A['d_' + k], cur()[g], P.dirt * c)
  }
  const hair = (on, k) => {
    if (P.dirt > 0.01 && on('head'))
      mesh(
        tex[k],
        A[k],
        k === 'leaf'
          ? (x, y) => {
              ;[x, y] = rot(x, y, 600, 300, P.lfr)
              return cur().head(x, y + P.lfy)
            }
          : cur().head,
        P.dirt,
      )
  }
  function drawYoung() {
    const g = cur(),
      kid = sgOf(st.id) === 'k',
      stu = sgOf(st.id) === 's',
      s = st.solo,
      all = s === 'all',
      map = {
        head: /^(head|ear)/,
        tail: /^tail/,
        body: /^body/,
        nut: /^(pac|ring|band|bow|note|pen|coin|cape|collar|badge)/,
        hand: /^hand/,
        foot: /^foot/,
      },
      on = (k) => all || map[s].test(k),
      put = (k) => {
        if (on(k)) {
          mesh(tex[k], A[k], g[k])
          dirty(k)
        }
      }
    const sh = (k, gap, c) => {
        if (all) cast(k, 6 + gap * 0.16, c * exp(-gap / 150))
      },
      hyp = Math.hypot,
      gL = hyp(P.lx, P.ly) * 0.3,
      gR = hyp(P.rx, P.ry) * 0.3
    put('tail')
    if (kid) {
      sh('cape', 10, 0.5)
      put('cape')
    }
    sh('body', 0, 0.45)
    sh('head', 6, 0.5)
    put('earL')
    put('earR')
    sh('head', 0, 0.4)
    put('body')
    if (stu) {
      sh('band', 2, 0.4)
      put('band')
    }
    if (kid) {
      sh('collar', 2, 0.5)
      put('collar')
      sh('badge', 2, 0.5)
    }
    sh('head', 14, 0.75)
    if (P.aL < 0.1) sh('handL', gL, 0.4)
    if (P.aR < 0.1) sh('handR', gR, 0.4)
    sh('footL', Math.abs(P.fLy) * 0.5, 0.35)
    sh('footR', Math.abs(P.fRy) * 0.5, 0.35)
    put('footL')
    put('footR')
    if (kid) put('badge')
    put('head')
    if (on('head')) {
      drawEyes()
      mesh(eyeTex, EB, g.head)
    }
    hair(on, 'leaf')
    if (stu) {
      sh('bowT', 5, 0.4)
      put('bowT')
      sh('bow', 6, 0.5)
      put('bow')
    } else if (!kid) {
      sh('pac', 2, 0.42)
      sh('ring', 4, 0.34)
      put('pac')
      sh('ring', 0, 0.2)
      put('ring')
    }
    if (stu && P.cn > 0.02) {
      sh('coin', Math.abs(P.cy) * 0.5, 0.4)
      put('coin')
    }
    hands(
      on,
      sh,
      gL,
      gR,
      stu && P.nt > 0.02
        ? () => {
            sh('note', 10, 0.45)
            put('note')
          }
        : 0,
      () => put('pen'),
    )
  }
  const sb = (k) => {
    const b = A[k]
    return [b[0] - SP, b[1] - SP, b[2] + SP * 2, b[3] + SP * 2]
  }
  const cast = (k, dy, c) => {
    if (st.shadow)
      mesh(
        shade[k],
        sb(k),
        (x, y) => {
          const p = cur()[k](x, y)
          return [p[0] + dy * 0.25 * U, p[1] + dy * U]
        },
        c,
        true,
      )
  }
  const shade = {},
    eyeImg = {}
  // 파츠를 뒤에서부터 그리고, 앞 파츠의 그림자를 그 위에 얹음. 멀어지면 그림자가 옅어지고 멀리 떨어짐
  function drawAll() {
    const s = st.solo,
      all = s === 'all',
      on = (k) =>
        all || k.startsWith(s) || (s === 'head' && k.startsWith('ear')),
      put = (k) => {
        if (on(k)) {
          mesh(tex[k], A[k], G[k])
          dirty(k)
        }
      }
    const sh = (k, gap, c) => {
        if (all) cast(k, 7 + gap * 0.16, c * exp(-gap / 130))
      },
      ab = Math.abs,
      hyp = Math.hypot
    const gN = ab(P.ny - S.hy.p),
      gL = hyp(P.lx, P.ly) * 0.35,
      gR = hyp(P.rx, P.ry) * 0.35
    put('tail')
    sh('body', 0, 0.45)
    sh('head', 6, 0.5)
    put('earL')
    put('earR')
    sh('head', 0, 0.4)
    put('body')
    sh('head', 14, 0.75)
    sh('nut', ab(P.ny) * 0.3, 0.42)
    if (P.aL < 0.1) sh('handL', gL, 0.4)
    if (P.aR < 0.1) sh('handR', gR, 0.4)
    sh('footL', ab(P.fLy) * 0.5, 0.35)
    sh('footR', ab(P.fRy) * 0.5, 0.35)
    put('footL')
    put('footR')
    if (P.ny > 90) sh('nut', 0, 0.4)
    put('head')
    if (on('head')) {
      drawEyes()
      mesh(eyeTex, EB, G.head)
    }
    hair(on, 'leaf')
    if (P.ny < 110) sh('nut', gN * 0.4, 0.32)
    if (P.aL < 0.1) sh('handL', gL, 0.36)
    if (P.aR < 0.1) sh('handR', gR, 0.36)
    put('nut')
    hands(on, sh, gL, gR)
  }

  /* ---------- 눈 ---------- */
  function drawEyes() {
    const c = cf()
    const k = 512 / EB[2],
      ky = 512 / EB[3],
      ink = '#5c240e',
      lx = LX(),
      ly = LY()
    ec.setTransform(1, 0, 0, 1, 0, 0)
    ec.clearRect(0, 0, 512, 512)
    ec.setTransform(k, 0, 0, ky, -EB[0] * k, -EB[1] * ky)
    ec.lineCap = ec.lineJoin = 'round'
    ec.strokeStyle = ink
    const bl = clamp(1 - P.closed, 0, 1),
      big = c.big
    c.eye.forEach(([x, y, a], i) => {
      ec.save()
      ec.translate(x + lx * 11, y + ly * 9)
      ec.scale(big, big)
      let e = P.eye
      if (e === 'wink') e = i ? 'sq1' : 'open'
      if (e === 'excited') e = 'sq' + i
      if (e === 'tired') e = P.closed > 0.62 ? 'sleep' : 'open'
      const tired = e === 'weary'
      if (tired && bl < 0.35) e = 'sleep'
      const line = (g) => {
        ec.lineWidth = 18
        ec.beginPath()
        g()
        ec.stroke()
      }
      if (e === 'happy') {
        ec.scale(1, mix(0.25, 1, bl))
        line(() => {
          ec.moveTo(-45, 20)
          ec.bezierCurveTo(-34, -38, 34, -38, 45, 20)
        })
      } else if (e === 'sleep')
        line(() => {
          ec.moveTo(-43, -6)
          ec.bezierCurveTo(-28, 30, 28, 30, 43, -6)
        })
      else if (e === 'sq0' || e === 'sq1') {
        const d = e === 'sq0' ? 1 : -1
        ec.scale(1, mix(0.25, 1, bl))
        line(() => {
          ec.moveTo(-32 * d, -31)
          ec.lineTo(32 * d, 2)
          ec.lineTo(-32 * d, 35)
        })
      } else if (bl < 0.17)
        line(() => {
          ec.moveTo(-43, 8)
          ec.quadraticCurveTo(0, 26, 43, 8)
        })
      else {
        const w = e === 'wide' ? 1.13 + 0.12 * jel(st.t, 0.08, 5, 22) : 1
        ec.rotate((a * Math.PI) / 180)
        ec.scale(w * mix(1.13, 1, bl), w * bl)
        const o = i ? -1 : 1
        if (e === 'focus') {
          ec.beginPath()
          ec.moveTo(-90, -40 - o * 27)
          ec.lineTo(90, -40 + o * 27)
          ec.lineTo(90, 120)
          ec.lineTo(-90, 120)
          ec.clip()
        }
        if (tired) ec.scale(0.94, 0.88)
        const k = i ? 'eyeR' : 'eyeL',
          b = A[k]
        ec.rotate((-a * Math.PI) / 180)
        ec.drawImage(
          eyeImg[k],
          b[0] - (i ? 595 : 370),
          b[1] - (i ? 577 : 572),
          b[2],
          b[3],
        )
        ec.rotate((a * Math.PI) / 180)
        ec.fillStyle = '#fffaf3'
        if (e === 'spark') {
          const q = 0.75 + 0.25 * sin((st.t * TAU) / 0.7 + i)
          ec.beginPath()
          ec.ellipse(-13, 27, 10 * q, 12 * q, 0, 0, 7)
          ec.fill()
        }
        if (tired) {
          ec.beginPath()
          ec.ellipse(-13, 30, 11, 12, 0, 0, 7)
          ec.fill()
          ec.beginPath()
          ec.ellipse(12, 38, 5, 5, 0, 0, 7)
          ec.fill()
        }
        if (e === 'focus') {
          ec.lineWidth = 16
          ec.beginPath()
          ec.moveTo(-46, -40 - o * 14)
          ec.lineTo(46, -40 + o * 14)
          ec.stroke()
        }
      }
      ec.restore()
      if (P.eye === 'weary') {
        const o = i ? -1 : 1
        ec.save()
        ec.translate(x + lx * 8 - o * 4, y - 104 + ly * 5)
        ec.lineWidth = 11
        ec.strokeStyle = '#a4552a'
        ec.beginPath()
        ec.moveTo(-o * 25, 11)
        ec.quadraticCurveTo(o * 2, 4, o * 21, -12)
        ec.stroke()
        ec.restore()
      }
    })
    gl.bindTexture(gl.TEXTURE_2D, eyeTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, eyeC)
  }

  /* ---------- 바닥 그림자 · 효과 · 관절 ---------- */
  const bx = backC.getContext('2d'),
    c2 = fxC.getContext('2d')
  function floor() {
    if (!st.shadow || st.solo !== 'all') return
    const e = (x, y, rx, ry, al) => {
      bx.save()
      bx.translate(CX + x * U, GY + y * U)
      bx.scale(rx * U, ry * U)
      const g = bx.createRadialGradient(0, 0, 0, 0, 0, 1),
        c = st.bg === 'dark' ? '0,0,0' : '140,58,10'
      g.addColorStop(0, `rgba(${c},${al})`)
      g.addColorStop(0.55, `rgba(${c},${al * 0.55})`)
      g.addColorStop(1, `rgba(${c},0)`)
      bx.fillStyle = g
      bx.beginPath()
      bx.arc(0, 0, 1, 0, 7)
      bx.fill()
      bx.restore()
    }
    const h = clamp(-P.y / 330),
      k = mix(1, 0.62, h)
    e(
      (sgOf(st.id) === 'b' ? 85 : 130) + P.x,
      -4,
      560 * Math.min(1, cf().u ** 1.2) * k * P.sx,
      46 * k,
      mix(0.34, 0.16, h),
    )
    const f = (x, y) =>
      e(x + P.x, 2, 115 * k, 20 * k, 0.34 * exp((P.y + y) / 60))
    if (cf().HD) {
      f(-116, P.fLy)
      f(122, P.fRy)
    } else {
      f(-113, P.fLy)
      f(129, P.fRy)
    }
    if (P.ny > 60) e(-10, 14, 130, 18, 0.35 * clamp((P.ny - 60) / 108))
  }
  const at = (x, y) => [CX + x * U, GY + (y < -300 ? y + cf().fx : y) * U]
  function star(x, y, r, a, rr = 0) {
    if (a <= 0 || r <= 0) return
    const [X, Y] = at(x, y)
    bx.save()
    bx.globalAlpha = a
    bx.translate(X, Y)
    bx.rotate(rr)
    bx.scale(r * U, r * U)
    bx.strokeStyle = '#fdbb42'
    bx.lineWidth = 0.3
    bx.lineJoin = 'round'
    bx.beginPath()
    bx.moveTo(0, -1)
    for (const [a, b, c, d] of [
      [0.2, -0.2, 1, 0],
      [0.2, 0.2, 0, 1],
      [-0.2, 0.2, -1, 0],
      [-0.2, -0.2, 0, -1],
    ])
      bx.quadraticCurveTo(a, b, c, d)
    bx.closePath()
    bx.stroke()
    bx.restore()
  }
  function heart(x, y, r, a, rr) {
    if (a <= 0) return
    const [X, Y] = at(x, y)
    c2.save()
    c2.globalAlpha = a
    c2.translate(X, Y)
    c2.rotate(rr)
    c2.scale(r * U, r * U)
    c2.fillStyle = '#ff7e9b'
    c2.beginPath()
    c2.moveTo(0, 0.9)
    c2.bezierCurveTo(-1.5, -0.1, -0.95, -1.05, 0, -0.4)
    c2.bezierCurveTo(0.95, -1.05, 1.5, -0.1, 0, 0.9)
    c2.fill()
    c2.restore()
  }
  function rays(x, y, q, dir) {
    if (q <= 0 || q >= 1) return
    c2.save()
    c2.strokeStyle = st.bg === 'yellow' ? '#ff8a3d' : '#fdb52c'
    c2.lineCap = 'round'
    c2.lineWidth = 40 * U * Math.min(1, q * 6)
    c2.globalAlpha = 1 - ramp(q, 0.6, 1)
    for (const d of [-0.55, 0, 0.55]) {
      const r = mix(34, 120, 1 - (1 - q) ** 3),
        l = 58 * sin(Math.min(1, q * 1.25) * Math.PI * 0.8 + 0.25),
        an = (dir < 0 ? -2.45 : -0.75) + d,
        [X, Y] = at(x, y)
      c2.beginPath()
      c2.moveTo(X + cos(an) * r * U, Y + sin(an) * r * U)
      c2.lineTo(X + cos(an) * (r + l) * U, Y + sin(an) * (r + l) * U)
      c2.stroke()
    }
    c2.restore()
  }
  function drop(x, y, r, a) {
    if (a <= 0) return
    const [X, Y] = at(x, y)
    c2.save()
    c2.globalAlpha = a
    c2.translate(X, Y)
    c2.scale(r * U, r * U)
    c2.fillStyle = '#8ccdf2'
    c2.beginPath()
    c2.moveTo(0, -1.25)
    c2.bezierCurveTo(0.3, -0.6, 0.8, -0.1, 0.8, 0.35)
    c2.arc(0, 0.35, 0.8, 0, Math.PI)
    c2.bezierCurveTo(-0.8, -0.1, -0.3, -0.6, 0, -1.25)
    c2.fill()
    c2.fillStyle = 'rgba(255,255,255,.75)'
    c2.beginPath()
    c2.ellipse(-0.3, 0.35, 0.16, 0.28, 0.3, 0, 7)
    c2.fill()
    c2.restore()
  }
  function sighs(x, y, q, d) {
    if (q <= 0 || q >= 1) return
    const m = sin(Math.PI * q) * 0.95
    c2.save()
    c2.fillStyle =
      st.bg === 'cream' || st.bg === 'white' ? '#e0ccb4' : '#fffaf2'
    c2.globalAlpha = m
    for (const [a, b, r] of [
      [0, 0, 30],
      [34, -12, 38],
      [74, 2, 28],
    ]) {
      c2.beginPath()
      c2.arc(
        ...at(x + d * (a + 150 * q), y + b - 26 * q),
        r * (0.55 + 0.6 * q) * U,
        0,
        7,
      )
      c2.fill()
    }
    c2.restore()
  }
  function motes(t, n, s = 1) {
    c2.save()
    c2.fillStyle = '#c39a6b'
    for (let i = 0; i < n; i++) {
      const q = (t / 2 + i / n) % 1,
        a = i * 2.4
      c2.globalAlpha = 0.4 * sin(Math.PI * q)
      c2.beginPath()
      c2.arc(
        ...at(90 + cos(a) * (470 + 90 * q) * s, -430 + sin(a) * 330 - 60 * q),
        (9 + (i % 3) * 5) * U,
        0,
        7,
      )
      c2.fill()
    }
    c2.restore()
  }
  function mark(s, x, y, k, col, r, a = 1) {
    if (k <= 0 || a <= 0) return
    const [X, Y] = at(x, y)
    c2.save()
    c2.globalAlpha = a
    c2.translate(X, Y)
    c2.rotate(r)
    c2.scale(k, k)
    c2.font = `400 ${180 * U}px Jua,sans-serif`
    c2.textAlign = 'center'
    c2.textBaseline = 'middle'
    c2.lineJoin = 'round'
    if (s.length > 1 || (st.bg !== 'cream' && st.bg !== 'white')) {
      c2.strokeStyle = '#fff9ef'
      c2.lineWidth = 26 * U
      c2.strokeText(s, 0, 0)
    }
    c2.fillStyle = col
    c2.fillText(s, 0, 0)
    c2.restore()
  }
  function puff(t, a) {
    const q = (t - a) / 0.5
    if (q <= 0 || q >= 1) return
    bx.fillStyle =
      st.bg === 'cream' || st.bg === 'white' ? '#f3dcc0' : '#fff3e1'
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? -1 : 1,
        k = i % 3,
        X =
          -10 + s * (290 + k * 40 + 130 * (1 - (1 - q) ** 2) * (0.6 + k * 0.2)),
        Y = -14 - k * 12 * q
      bx.globalAlpha = 0.85 * (1 - q)
      bx.beginPath()
      bx.arc(...at(X, Y), (40 - k * 8) * (0.6 + q * 0.7) * U, 0, 7)
      bx.fill()
    }
    bx.globalAlpha = 1
  }
  const popK = (t) => (t <= 0 ? 0 : 1 - exp(-t * 7) * cos(t * 13))
  // 먼지 알갱이가 톡 튀어 떨어짐
  function bits(t, t0, x, y, n, w, up) {
    const q = (t - t0) / 0.85
    if (q <= 0 || q >= 1 || !P.dirt) return
    c2.save()
    c2.fillStyle = '#c9a074'
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1 || 1)) * 2 - 1
      c2.globalAlpha = 0.8 * (1 - q * q)
      c2.beginPath()
      c2.arc(
        ...at(
          x + a * w * (0.35 + q) + 9 * sin(i * 7),
          y -
            up * (1 - 0.35 * Math.abs(a)) * 4 * q * (1 - q) * 0.8 +
            130 * q * q,
        ),
        (8 + ((i * 5) % 9)) * (1 - 0.4 * q) * U,
        0,
        7,
      )
      c2.fill()
    }
    c2.restore()
  }
  function cloud(t, t0, x, y, d, k = 1) {
    for (let i = 0; i < 3; i++)
      sighs(x + d * i * 26, y - i * 16 + 8, (t - t0 - i * 0.05) / 0.9, d * k)
  }
  function bubble(x, y, r, a) {
    if (a <= 0) return
    const [X, Y] = at(x, y)
    c2.save()
    c2.globalAlpha = a
    c2.beginPath()
    c2.arc(X, Y, r * U, 0, 7)
    c2.fillStyle = 'rgba(190,228,250,.38)'
    c2.fill()
    c2.strokeStyle = '#8fc9ee'
    c2.lineWidth = 5 * U
    c2.stroke()
    c2.fillStyle = 'rgba(255,255,255,.95)'
    c2.beginPath()
    c2.ellipse(
      X - r * 0.36 * U,
      Y - r * 0.36 * U,
      r * 0.24 * U,
      r * 0.15 * U,
      -0.7,
      0,
      7,
    )
    c2.fill()
    c2.restore()
  }
  // 머리 위 좌표: 단계마다 얼굴 위치가 달라 실제 변형값에서 읽음
  const fp = (x, y) => {
    const p = cur().head(x, y),
      X = (p[0] - CX) / U
    let Y = (p[1] - GY) / U
    return [X, Y < -300 + cf().fx ? Y - cf().fx : Y]
  }
  const word = (s, x, y, t, a, k, col, r) =>
    mark(s, x, y, k * popK(t - a), col, r, 1 - ramp(t, a + 0.75, a + 1.05))
  function swirl(x, y, t, a) {
    if (a <= 0) return
    c2.save()
    c2.translate(...at(x, y))
    c2.rotate((t * TAU) / 1.8)
    c2.strokeStyle = '#9a62e8'
    c2.globalAlpha = a
    c2.lineCap = 'round'
    c2.lineWidth = 12 * U
    c2.beginPath()
    for (let i = 0; i <= 60; i++) {
      const h = (i / 60) * TAU * 2.2,
        r = (5 + i * 0.95) * U
      c2.lineTo(cos(h) * r, sin(h) * r)
    }
    c2.stroke()
    c2.restore()
  }
  function effectsCare() {
    const t = st.t,
      n = st.id.replace(/^[bks]-/, '').replace('face-', 'wf-'),
      sd = st.side
    if (st.solo === 'all')
      switch (n) {
        case 'wr-idle':
          cloud(t, 2.3, -330, -420, -1)
          break
        case 'wr-pat':
          for (let i = 0; i < 3; i++) {
            const q = (t - 0.7 - i * 0.5) / 1.2
            if (q > 0 && q < 1)
              heart(
                (i % 2 ? 1 : -1) * (430 + i * 20) + 18 * sin(q * 6 + i),
                -900 - 150 * q,
                (28 + i * 5) * Math.min(1, popK(q * 1.4)),
                1 - ramp(q, 0.6, 1),
                0.2 * sin(q * 5 + i),
              )
          }
          bits(t, 0.12, ...fp(470, 270), 6, 170, 90)
          bits(t, 1.15, ...fp(470, 270), 4, 150, 70)
          break
        case 'wr-cheek':
          bits(t, 0.02, ...fp(470 + sd * 330, 660), 5, 90, 70)
          break
        case 'wr-ear':
          bits(t, 0.08, ...fp(260, 160), 5, 110, 80)
          bits(t, 0.35, ...fp(720, 190), 5, 110, 80)
          bits(t, 0.75, ...fp(470, 220), 5, 230, 90)
          break
        case 'wr-belly':
          word('꼬르륵', 480, -330, t, 0.62, 0.46, '#a4552a', 0.08)
          word('꼬륵', -440, -360, t, 1.4, 0.4, '#a4552a', -0.1)
          break
        case 'wr-tail':
          for (const a of [0.15, 0.5, 0.9]) bits(t, a, 560, -520, 6, 190, 110)
          break
        case 'wr-foot':
          rays(sd > 0 ? 330 : -330, -130, (t - 0.1) / 0.6, sd)
          bits(t, 0.12, sd > 0 ? 140 : -120, -30, 4, 90, 50)
          break
        case 'wr-hand':
          {
            const a = pulse(t, 0.8, 1, 1.9, 2.2)
            star(
              sd > 0 ? 560 : -480,
              -640,
              28 * (0.7 + 0.3 * sin(t * 9)),
              a,
              0.2,
            )
          }
          cloud(t, 2.5, -300, -380, -1)
          break
        case 'wr-cheer':
          {
            const a = pulse(t, 0.25, 0.5, 1.9, 2.4)
            ;[
              [-450, -940, 40],
              [470, -1010, 48],
              [640, -700, 30],
              [-500, -600, 26],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y - 14 * sin(t * 4 + i),
                r * (0.72 + 0.32 * sin(t * 8 + i * 1.7)),
                a,
                0.25 * sin(t * 3 + i),
              ),
            )
          }
          puff(t, 1.14)
          bits(t, 0.62, ...fp(470, 270), 6, 220, 120)
          cloud(t, 3.1, -320, -400, -1)
          break
        case 'wr-sigh':
          cloud(t, 1.3, -300, -400, -1, 1.4)
          cloud(t, 1.65, -330, -440, -1)
          break
        case 'wr-sneeze':
          word('에취!', -440, -900, t, 1.27, 0.62, '#ff8a3d', -0.14)
          cloud(t, 1.27, -300, -420, -1, 2)
          cloud(t, 1.35, -260, -360, -1, 1.5)
          bits(t, 1.3, ...fp(470, 270), 6, 220, 130)
          break
        case 'wr-yawn':
          {
            const q = clamp((t - 1.5) / 1.1),
              [x, y] = fp(sd > 0 ? 250 : 690, 640)
            if (q > 0)
              drop(x, y + 70 * q, 18 * Math.min(1, q * 5), 1 - ramp(q, 0.75, 1))
          }
          for (let i = 0; i < 2; i++) {
            const q = (t - 1.1 - i * 0.55) / 1.3
            if (q > 0 && q < 1)
              mark(
                i ? 'z' : 'Z',
                430 + q * 110,
                -900 - q * 150,
                0.36 + 0.2 * q,
                '#9a62e8',
                0.12,
                sin(Math.PI * q),
              )
          }
          break
        case 'wr-scratch':
          for (const a of [0.4, 0.8, 1.2, 1.6])
            bits(t, a, ...fp(470 + sd * 320, 700), 4, 80, 60)
          break
        case 'wr-shake':
          for (const a of [0.45, 0.7, 0.95, 1.2]) {
            bits(t, a, ...fp(470, 360), 7, 440, 110)
            puff(t, a)
          }
          swirl(430, -1040, t, 0.8 * pulse(t, 1.65, 1.85, 2.7, 3))
          break
        case 'wr-nod':
          for (let i = 0; i < 2; i++) {
            const q = (t - 0.7 - i * 0.6) / 1.2
            if (q > 0 && q < 1 && t < 2.12)
              mark(
                i ? 'z' : 'Z',
                470 + q * 120,
                -880 - q * 170,
                0.4 + 0.2 * q,
                '#9a62e8',
                0.12,
                sin(Math.PI * q),
              )
          }
          word('!', 480, -1010, t, 2.14, 0.9, '#ff8a3d', 0.16)
          break
        case 'wr-flop':
          puff(t, 1.2)
          bits(t, 1.2, 20, -120, 8, 420, 110)
          cloud(t, 1.95, -310, -380, -1)
          break
        case 'wr-cry':
        case 'wf-teary':
          for (let i = 0; i < 2; i++) {
            const q = ((t / (n === 'wr-cry' ? 1.6 : 4) + i / 2) % 1) * 1.5,
              [x, y] = fp(i ? 668 : 290, 650)
            if (q < 1)
              drop(
                x,
                y + 95 * q * q,
                20 * Math.min(1, q * 5),
                1 - ramp(q, 0.75, 1),
              )
          }
          break
        case 'wr-wash':
          for (let i = 0; i < 6; i++) {
            const q = (t - 0.45 - i * 0.27) / 1.7
            if (q > 0 && q < 1)
              bubble(
                (i % 2 ? 1 : -1) * (380 + i * 34) + 24 * sin(q * 6 + i),
                -560 - 420 * q - (i % 3) * 70,
                (26 + ((i * 7) % 24)) * Math.min(1, q * 5),
                1 - ramp(q, 0.75, 1),
              )
          }
          break
        case 'wf-dizzy':
          swirl(430, -1040, t, 0.8)
          break
        case 'wf-hope':
          {
            const a = 0.9
            ;[
              [-430, -820, 28],
              [470, -900, 34],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y,
                r * (0.7 + 0.35 * sin((t * TAU) / 1.5 + i * 2)),
                a,
                0.15,
              ),
            )
          }
          break
        case 'wf-sad':
          {
            const q = clamp((t - 0.5) / 1.5),
              [x, y] = fp(800, 420)
            if (q > 0)
              drop(
                x + 30,
                y + 90 * q * q,
                20 * Math.min(1, q * 6),
                1 - ramp(q, 0.7, 1),
              )
          }
          break
      }
  }
  function effects() {
    effectsCare()
    const t = st.t
    if (st.solo === 'all')
      switch (st.id.replace(/^[bks]-(?=face)/, '')) {
        case 'b-look':
          rays(-430, -900, (t - 2.85) / 0.7, -1)
          break
        case 'b-play':
          puff(t, 2.12)
          rays(-440, -1010, (t - 1.7) / 0.7, -1)
          break
        case 'b-roll':
          rays(-440, -950, ((t % 0.84) / 0.8) * (t < 2.4 ? 1 : 9), -1)
          break
        case 'b-crawl':
          break
        case 'b-suck':
          for (let i = 0; i < 2; i++) {
            const q = (t / 2.4 + i / 2) % 1
            heart(
              -430 - 20 * i + 18 * sin(q * 6),
              -850 - 170 * q,
              (30 + i * 6) * Math.min(1, popK(q * 2)),
              1 - ramp(q, 0.6, 1),
              0.2 * sin(q * 5),
            )
          }
          break
        case 'b-sleep':
          for (let i = 0; i < 2; i++) {
            const q = (t / 4 + i / 2) % 1
            mark(
              i ? 'z' : 'Z',
              480 + q * 170 + 22 * sin(q * 7),
              -880 - q * 230,
              0.4 + q * 0.4,
              '#9a62e8',
              0.12,
              ramp(q, 0, 0.15) * (1 - ramp(q, 0.7, 1)),
            )
          }
          break
        case 's-write':
          {
            const a = pulse(t, 3.3, 3.5, 4.1, 4.4)
            ;[
              [-250, -300, 34],
              [250, -330, 26],
              [-300, -120, 22],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y,
                r * (0.75 + 0.3 * sin(t * 8 + i * 2)),
                a,
                0.3 * sin(t * 4 + i),
              ),
            )
            rays(-430, -1000, (t - 3.35) / 0.7, -1)
          }
          break
        case 's-think':
          mark(
            '?',
            560,
            -1040 + 10 * sin(t * 4),
            popK((t - 0.55) * 1.4),
            '#ff8a3d',
            0.12 + 0.08 * sin(t * 3),
            1 - ramp(t, 1.8, 1.98),
          )
          mark(
            '!',
            560,
            -1060 + P.y,
            popK(t - 2.08),
            '#ff8a3d',
            0.16,
            1 - ramp(t, 3.2, 3.5),
          )
          puff(t, 2.42)
          break
        case 's-raise':
          rays(
            560,
            -1000,
            (((t - 0.55) % 0.72) / 0.7) * (t > 0.55 && t < 2.3 ? 1 : 9),
            1,
          )
          break
        case 's-coin':
          rays(-400, -960, (t - 1.95) / 0.7, -1)
          rays(420, -980, (t - 1.95) / 0.7, 1)
          break
        case 's-ribbon':
          {
            const a = pulse(t, 1.75, 1.95, 2.45, 2.8)
            ;[
              [-190, -300, 32],
              [196, -280, 26],
              [-130, -90, 20],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y,
                r * (0.7 + 0.35 * sin(t * 9 + i * 2)),
                a,
                0.3 * sin(t * 4 + i),
              ),
            )
          }
          break
        case 'b-tired':
          {
            const q = clamp((t - 2.35) / 1.1)
            drop(
              -268,
              -560 + 90 * q,
              20 * Math.min(1, q * 5),
              1 - ramp(q, 0.75, 1),
            )
            sighs(170, -420, (t - 2.4) / 1.1, 1)
          }
          break
        case 'k-tired':
          for (let i = 0; i < 3; i++) {
            const q = (t / 1.6 + i / 3) % 1,
              l = i !== 1
            if (t / 1.6 + i / 3 >= 0)
              drop(
                (l ? -400 : 430) + (l ? -1 : 1) * 70 * q + (i === 2 ? 40 : 0),
                -820 + (i === 2 ? 130 : 0) + 110 * q * q - 50 * q,
                24 * Math.min(1, q * 6),
                1 - ramp(q, 0.6, 1),
              )
          }
          for (let i = 0; i < 5; i++)
            sighs(-250, -330, (t - 0.15 - i * 0.8) / 0.62, -1)
          break
        case 's-tired':
          {
            c2.save()
            const [X, Y] = at(430, -1090)
            c2.translate(X, Y)
            c2.rotate((t * TAU) / 2)
            c2.strokeStyle = '#9a62e8'
            c2.globalAlpha = 0.8
            c2.lineCap = 'round'
            c2.lineWidth = 13 * U
            c2.beginPath()
            for (let i = 0; i <= 60; i++) {
              const a = (i / 60) * TAU * 2.3,
                r = (6 + i * 1.15) * U
              c2.lineTo(cos(a) * r, sin(a) * r)
            }
            c2.stroke()
            c2.restore()
            sighs(-280, -330, (t - 2.2) / 1.1, -1)
          }
          break
        case 'tired':
          sighs(-330, -420, (t - 2.25) / 1.2, -1)
          {
            const q = clamp((t - 0.3) / 1.4)
            drop(
              400,
              -880 + 110 * q * q,
              26 * Math.min(1, q * 6),
              q > 0 ? 1 - ramp(q, 0.7, 1) : 0,
            )
          }
          break
        case 'b-dirty':
        case 'k-dirty':
        case 's-dirty':
        case 'dirty':
          if (worn) motes(t, 5)
          if (st.id === 'k-dirty') {
            const a = pulse(t, 1.3, 1.5, 2.5, 2.8)
            star(-360, -560, 30 * (0.7 + 0.3 * sin(t * 9)), a, 0.2)
          }
          if (st.id === 'dirty') {
            puff(t, 1.3)
            puff(t, 1.6)
            puff(t, 1.95)
          }
          break
        case 'k-hero':
          rays(-430, -1010, (t - 0.6) / 0.7, -1)
          {
            const a = pulse(t, 0.7, 0.95, 2.5, 2.9)
            ;[
              [560, -960, 46],
              [660, -760, 30],
              [-520, -560, 30],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y - 14 * sin(t * 4 + i),
                r * (0.75 + 0.3 * sin(t * 7 + i * 2)),
                a,
                0.25 * sin(t * 3 + i),
              ),
            )
          }
          break
        case 'k-fly':
          rays(-440, -1000 + P.y, (t - 0.5) / 0.6, -1)
          puff(t, 2.05)
          break
        case 'k-badge':
          {
            const a = pulse(t, 0.65, 0.85, 2.1, 2.5)
            ;[
              [-128, -268, 30],
              [126, -250, 24],
              [-108, -70, 20],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y,
                r * (0.7 + 0.35 * sin(t * 9 + i * 2)),
                a,
                0.3 * sin(t * 4 + i),
              ),
            )
          }
          break
        case 'k-try':
          puff(t, 2.14)
          rays(-430, -1040, (t - 1.7) / 0.7, -1)
          rays(430, -1060, (t - 1.7) / 0.7, 1)
          break
        case 'k-greet':
        case 's-greet':
        case 'greet':
          rays(-425, -590 - 300, (t - 0.45) / 0.7, -1)
          rays(-425, -890, (t - 1.2) / 0.7, -1)
          break
        case 'jump':
          rays(-430, -1050, (t - 0.45) / 0.6, -1)
          puff(t, 1.08)
          break
        case 'hug':
          for (let i = 0; i < 4; i++) {
            const q = (t - 0.6 - i * 0.32) / 1.15
            if (q > 0 && q < 1)
              heart(
                (i % 2 ? 1 : -1) * (440 + i * 14) + 22 * sin(q * 6 + i),
                -960 - 190 * q,
                (34 + (i % 3) * 8) * Math.min(1, popK(q * 1.2)),
                1 - ramp(q, 0.6, 1),
                0.2 * sin(q * 5 + i),
              )
          }
          break
        case 'collect':
          puff(t, 0.62)
          rays(330, -1010, (t - 2.85) / 0.7, 1)
          rays(-400, -1010, (t - 2.85) / 0.7, -1)
          break
        case 'k-cheer':
        case 's-cheer':
        case 'celebrate':
          puff(t, 0.92)
          puff(t, 1.76)
          {
            const a = pulse(t, 0.35, 0.55, 2.8, 3.3)
            ;[
              [-470, -1000, 44],
              [430, -1150, 62],
              [800, -880, 46],
              [-520, -640, 32],
              [90, -1290, 38],
              [-230, -1230, 30],
              [840, -520, 30],
            ].forEach(([x, y, r], i) =>
              star(
                x,
                y - 16 * sin(t * 4 + i),
                r * (0.72 + 0.32 * sin(t * 8 + i * 1.7)),
                a,
                0.25 * sin(t * 3 + i),
              ),
            )
          }
          break
        case 'k-sleep':
        case 's-sleep':
        case 'sleep':
        case 'face-sleepy':
          for (let i = 0; i < 2; i++) {
            const q = (t / 4 + i / 2) % 1
            mark(
              i ? 'z' : 'Z',
              480 + q * 170 + 22 * sin(q * 7),
              -880 - q * 260,
              0.45 + q * 0.5,
              '#9a62e8',
              0.12,
              ramp(q, 0, 0.15) * (1 - ramp(q, 0.7, 1)),
            )
          }
          break
        case 'wake':
          rays(-430, -1010, (t - 0.95) / 0.7, -1)
          rays(300, -1090, (t - 0.95) / 0.7, 1)
          break
        case 'ears':
          rays(-330, -1140, (t - 0.2) / 0.6, -1)
          rays(330, -1150, (t - 0.65) / 0.6, 1)
          break
        case 'face-excited':
          rays(-400, -1010, (t % 0.84) / 0.8, -1)
          break
        case 'face-wink':
          rays(390, -1010, (t - 0.35) / 0.8, 1)
          break
        case 'face-surprise':
          mark(
            '!',
            540,
            -1060 + P.y,
            popK(t - 0.05),
            '#ff8a3d',
            0.18,
            1 - ramp(t, 2.1, 2.5),
          )
          break
        case 'face-curious':
          mark(
            '?',
            590,
            -1010 + 10 * sin((TAU * t) / 2.8),
            1,
            '#ff8a3d',
            0.12 + 0.1 * sin((TAU * t) / 2.8),
          )
          break
      }
  }

  // 누른 자리에서 퍼지는 작은 점
  const pokes = []
  function pokeFx() {
    const now = performance.now()
    for (let i = pokes.length; i--;) {
      const v = pokes[i],
        q = (now - v.t) / 480
      if (q >= 1) {
        pokes.splice(i, 1)
        continue
      }
      c2.save()
      c2.fillStyle = '#e6cba8'
      c2.globalAlpha = 0.85 * (1 - q)
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU + 0.4,
          r = (24 + 74 * (1 - (1 - q) ** 2)) * U
        c2.beginPath()
        c2.arc(
          v.x + cos(a) * r,
          v.y + sin(a) * r,
          (15 - (j % 2) * 5) * (1 - 0.5 * q) * U,
          0,
          7,
        )
        c2.fill()
      }
      c2.restore()
    }
  }

  /* ---------- 누르기 · 혼자 하는 동작 ---------- */
  // 부위마다 반응 두 가지를 번갈아. 빠르게 다섯 번 누르면 잠깐 기운이 남
  const REACT = {
      head: ['pat', 'nod'],
      cheek: ['cheek', 'scratch'],
      ear: ['ear', 'shake'],
      belly: ['belly', 'sigh'],
      tail: ['tail', 'sneeze'],
      hand: ['hand', 'wash'],
      foot: ['foot', 'flop'],
    },
    WHIM = {
      tired: ['sigh', 'yawn', 'nod', 'flop', 'sigh'],
      worn: ['sigh', 'yawn', 'nod', 'scratch', 'sneeze'],
      well: ['ear', 'tail', 'yawn', 'scratch', 'sneeze'],
    }
  // 부위의 가운데와 반지름 (그림 좌표). 두 번째 칸은 반대쪽
  const ZONE = {
      head: [[470, 330, 170]],
      cheek: [
        [215, 650, 120],
        [715, 660, 120],
      ],
      ear: [
        [290, 190, 130],
        [735, 220, 130],
      ],
      belly: [[470, 1040, 130]],
      tail: [
        [1010, 560, 190],
        [980, 860, 190],
      ],
      hand: [
        [265, 908, 95],
        [650, 917, 95],
      ],
      foot: [
        [355, 1135, 85],
        [597, 1138, 85],
      ],
    },
    PART = {
      head: 'head',
      cheek: 'head',
      ear: 'earL',
      belly: 'body',
      tail: 'tail',
      hand: 'handL',
      foot: 'footL',
    }
  const turn = {}
  let taps = [],
    lastWhim
  const go = (n) => {
    const g = sgOf(st.id)
    play((g === 'a' ? '' : g + '-') + 'wr-' + n)
  }
  const whim = () => {
    const w = WHIM[st.view]
    let n
    do n = w[Math.floor(Math.random() * w.length)]
    while (n === lastWhim)
    lastWhim = n
    st.side = Math.random() < 0.5 ? -1 : 1
    go(n)
  }
  // 캔버스의 (x, y)에서 가장 가까운 부위와 방향. 모아 밖이면 null
  function zoneAt(x, y) {
    let best = null,
      m = 1.5
    const g = cur()
    for (const z in ZONE)
      ZONE[z].forEach(([a, b, r], i) => {
        const k =
            i && /L$/.test(PART[z]) ? PART[z].slice(0, -1) + 'R' : PART[z],
          p = g[k](a, b),
          d = Math.hypot(p[0] - x, p[1] - y) / (r * U)
        if (d < m) {
          m = d
          best = [z, p[0] < g.head(470, 600)[0] ? -1 : 1]
        }
      })
    return best
  }
  function touch(z, side) {
    if (side) st.side = side
    const now = performance.now()
    taps = taps.filter((v) => now - v < 1600)
    taps.push(now)
    if (taps.length >= 5) {
      taps = []
      go('cheer')
    } else {
      turn[z] = (turn[z] ?? -1) + 1
      go(REACT[z][turn[z] % 2])
    }
  }

  /* ---------- 화면 ---------- */
  function render() {
    for (const c of [bx, c2]) {
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, W, H)
    }
    if (gl) {
      gl.viewport(0, 0, W, H)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uR, W, H)
    }
    fit()
    floor()
    if (gl) {
      const y = !!cf().HD
      EB = y ? EY : EA
      if (y) drawYoung()
      else drawAll()
    }
    effects()
    pokeFx()
  }
  function size() {
    const r = stageEl.getBoundingClientRect()
    D = Math.min(devicePixelRatio || 1, 2.5)
    W = Math.round(r.width * D)
    H = Math.round(r.height * D)
    for (const c of [backC, gc, fxC]) {
      c.width = W
      c.height = H
    }
    fit()
  }
  // 어릴수록 작게 서 있음
  function fit() {
    const u = Math.min(W / 1420, H / 1600)
    U = u * cf().u
    CX = W / 2 - U * cf().cx
    GY = H - Math.max(80 * u, (H - 1520 * u) / 2)
  }
  // ---------- 원본 끝 ----------

  // 화면을 떠나면 멈추고 정리한다
  let raf = 0,
    dead = false,
    last = 0,
    ro = null
  let hasArt = Object.keys(art).length > 0
  function loop(t) {
    if (dead) return
    const d = Math.min(0.05, (t - last) / 1000 || 0)
    last = t
    // '동작 줄이기'를 켠 기기에서는 기본 동작을 멈춰 둔다
    if (calm && st.playing && isIdle(st.id)) seek(0)
    if (st.playing) advance(d * st.speed)
    if (hasArt) render()
    raf = requestAnimationFrame(loop)
  }
  let ok
  const ready = new Promise((r) => (ok = r))
  async function load() {
    if (gl) initGL()
    await Promise.all(
      Object.keys(A).map(async (k) => {
        const i = new Image()
        i.src = A[k][4]
        await i.decode()
        if (dead) return
        if (/^(eye|bEye)/.test(k)) {
          eyeImg[k] = i
          return
        }
        if (gl) {
          tex[k] = mkTex(i)
          if (!/^(d_|leaf|arm|tail|ear|bTail|bEar|bTuft)/.test(k))
            shade[k] = mkShade(i)
        }
      }),
    )
    if (dead) return
    A.mittL = A.mittR = A.mitt
    shade.mittL = shade.mittR = shade.mitt
    if (gl) {
      eyeTex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, eyeTex)
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b)
    }
  }
  function start() {
    if (dead) return
    size()
    ro = new ResizeObserver(() => {
      size()
      if (hasArt) render()
    })
    ro.observe(stageEl)
    ok()
    raf = requestAnimationFrame(loop)
  }
  load()
    .catch((e) => {
      if (dead) return
      console.error('모아를 불러오지 못했어요', e)
      // 한 장이라도 못 불러오면 그리지 않는다. 시간은 흘러서 끝났다는 신호는 온다
      hasArt = false
    })
    .then(start)

  return {
    ready,
    supported: !!gl,
    motionNames: Object.keys(ALL),
    play,
    // 성장 단계와 상태(건강·지침·꼬질)를 정한다.
    // 상태를 바꾸면 모습만 달라지고 하던 동작은 이어진다. 단계를 바꾸면 기본 동작으로 돌아간다
    setLook(stage, condition) {
      setView({ healthy: 'well', tired: 'tired', dirty: 'worn' }[condition])
      if (sgOf(st.id) !== stage) play(idleOf(stage))
    },
    // 기본 동작으로 돌아간다
    rest() {
      if (!isIdle(st.id)) play(idleOf(sgOf(st.id)))
    },
    // 화면의 (clientX, clientY)를 누른 것으로 친다. 모아 밖이면 아무 일도 없다.
    // 자리를 안 주면(키보드) 아무 부위나 하나 고른다
    touch(clientX, clientY) {
      if (clientX === undefined) {
        const all = Object.keys(REACT)
        touch(all[Math.floor(Math.random() * all.length)])
        return
      }
      const r = stageEl.getBoundingClientRect(),
        x = (clientX - r.left) * D,
        y = (clientY - r.top) * D
      pick(act())
      fit()
      const z = zoneAt(x, y)
      if (!z) return
      pokes.push({ x, y, t: performance.now() })
      touch(...z)
    },
    // 가만히 두면 가끔 혼자 하품하거나 긁적인다. '동작 줄이기'를 켠 기기에서는 하지 않는다
    setLively(on) {
      st.auto = on && !calm
      st.wraps = 0
    },
    pause() {
      st.playing = false
    },
    resume() {
      st.playing = true
    },
    setSpeed(v) {
      st.speed = clamp(+v || 1, 0.25, 3)
    },
    getState: () => ({ id: st.id, time: st.t, playing: st.playing }),
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      if (gl) {
        const lose = gl.getExtension('WEBGL_lose_context')
        if (lose) lose.loseContext()
      }
      for (const c of [backC, gc, fxC]) c.remove()
    },
  }
}
