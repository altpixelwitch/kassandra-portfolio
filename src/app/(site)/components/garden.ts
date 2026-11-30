/* ------------------------------------------------------------------
   The botanical entrance, drawn on two canvases.

   Vines (top canvas): emerald vines set out from the sprigs already drawn
   in the KS XIII logo, curl and branch outwards in every direction, and
   open oxblood roses along the way.

   Carpet (bottom canvas): behind the vines, a dense carpet of leaves and
   roses blooms outward from the logo in a wave and closes over the logo
   last. It is laid out on an overlapping grid sized for the screen, so by
   COVER_END every pixel of every screen is covered by an opaque rose, with
   no gaps for the homepage to show through. Only then is the homepage
   revealed: the garden un-grows the way it grew, each rose and leaf closing
   and shrinking away, from the edges of the screen back in towards the
   middle, while the vines draw back along the paths they grew on.

   Everything comes from one clock and a fixed seed, so it grows the same
   way on every visit. The logo itself is never drawn here.
   ------------------------------------------------------------------ */

/* Timeline, in seconds after Enter */
export const GROW = 2.7 // the vines reach the edges of the screen
export const POP = 0.5 // a rose takes this long to open
export const COVER_START = 0.45 // the carpet begins to bloom, close behind the vines
export const COVER_END = 3.9 // every pixel is covered by now
export const HOLD = 0.45 // the screen stays fully engulfed for a moment
export const REVEAL = 1.9 // the garden un-grows, uncovering the homepage
export const END = COVER_END + HOLD + REVEAL
const REVEAL_AT = COVER_END + HOLD
const WILT = 0.5 // a rose or leaf takes this long to close and shrink away

/* Flat colours, like cut paper. Each rose is filled with exactly the red of
   "STANLEY SHOSTLE" in the name logo (--oxblood-bright, #761725), and its
   swirl and heart are drawn in a darker shade of it, so the flower as a whole
   reads as that same red rather than a lighter, pinker one; the greens are
   deep, shadowed emeralds */
const VINE = '#114a37'
const LEAF = '#0f4231'
const LEAF_DARK = '#0b3326'
const VINE_DEEP = '#0a2119'
const ROSE = '#761725'
const ROSE_LINE = '#4f0e19'
const ROSE_DEEP = '#430a13'

type Pt = { x: number; y: number; t: number }
type Vine = { pts: Pt[]; w: number }
type Bloom = { x: number; y: number; r: number; rot: number; t: number; kind: number; out?: number }
type Leaf = { x: number; y: number; len: number; rot: number; t: number; dark?: boolean; out?: number }
type Patch = { x: number; y: number; r: number; t: number; out: number }

/* Where a vine sets out from: a point on the logo and a direction */
export type Seed = { x: number; y: number; a: number }

/* The logo's oval on screen. Vines grow around it rather than across it,
   and the carpet closes over it last. */
export type Oval = { cx: number; cy: number; rx: number; ry: number }

export type Garden = {
  vines: Vine[]
  leaves: Leaf[]
  roses: Bloom[]
  carpet: { patches: Patch[]; leaves: Leaf[]; roses: Bloom[] }
}

/* Points on the sprigs drawn in the logo, in the PNG's own pixels
   (4000 × 4000, with the drawing centred and empty transparent space either
   side). Each pair is the two ends of one sprig. */
export const LOGO_SIZE = { w: 4000, h: 4000 }
const LOGO_SPRIGS: [number, number][][] = [
  [
    [1591, 501],
    [1104, 1137],
  ], // upper left
  [
    [2434, 501],
    [2936, 1152],
  ], // upper right
  [
    [1082, 2837],
    [1575, 3457],
  ], // lower left
]
/* The drawn oval's outer line, in the PNG's pixels (measured from the file) */
const LOGO_OVAL = { cx: 1999.5, cy: 1990, rx: 1255, ry: 1899 }

/* Seeded random so the garden grows the same way every visit */
export function makeRandom(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
/* Springs a little past full size, then settles: the pop of a rose opening */
const popOut = (p: number) => {
  const c1 = 1.9
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}

/* Turns the logo's box on screen into seeds and an oval for the garden.
   Nothing grows across the drawing: each sprig continues beyond the oval's
   outer line, so three to four shoots leave the rim just outside each sprig,
   fanning outwards from it like the sprig growing on past its frame. */
export function seedsFromLogo(rect: { left: number; top: number; width: number; height: number }) {
  const sx = rect.width / LOGO_SIZE.w
  const sy = rect.height / LOGO_SIZE.h
  const oval: Oval = {
    cx: rect.left + LOGO_OVAL.cx * sx,
    cy: rect.top + LOGO_OVAL.cy * sy,
    rx: LOGO_OVAL.rx * sx,
    ry: LOGO_OVAL.ry * sy,
  }
  const seeds: Seed[] = []
  LOGO_SPRIGS.forEach((sprig, i) => {
    const mx = rect.left + ((sprig[0][0] + sprig[1][0]) / 2) * sx
    const my = rect.top + ((sprig[0][1] + sprig[1][1]) / 2) * sy
    /* where the line from the centre through the sprig meets the rim */
    const theta = Math.atan2((my - oval.cy) / oval.ry, (mx - oval.cx) / oval.rx)
    const fan = i === 2 ? [-0.2, -0.07, 0.07, 0.2] : [-0.16, 0, 0.16]
    for (const k of fan) {
      const th = theta + k
      const x = oval.cx + Math.cos(th) * oval.rx * 1.03
      const y = oval.cy + Math.sin(th) * oval.ry * 1.03
      /* straight out from the rim, opening slightly like a fan */
      const normal = Math.atan2(Math.sin(th) / oval.ry, Math.cos(th) / oval.rx)
      seeds.push({ x, y, a: normal + k * 1.6 })
    }
  })
  return { seeds, oval }
}

const insideOval = (x: number, y: number, o: Oval, grow = 1, margin = 0) => {
  const dx = (x - o.cx) / (o.rx * grow + margin)
  const dy = (y - o.cy) / (o.ry * grow + margin)
  return dx * dx + dy * dy <= 1
}

/* ---------- Growing the garden ---------- */
export function growGarden(seeds: Seed[], oval: Oval, w: number, h: number): Garden {
  const rand = makeRandom(1987)
  const vmin = Math.min(w, h)
  const cell = Math.max(16, vmin * 0.042)
  const step = cell * 0.55
  const cols = Math.ceil(w / cell) + 4
  const rows = Math.ceil(h / cell) + 4
  const occ = new Int32Array(cols * rows).fill(-1)
  const roseOcc = new Uint8Array(cols * rows)
  const cellOf = (x: number, y: number) => {
    const c = Math.floor(x / cell) + 2
    const r = Math.floor(y / cell) + 2
    if (c < 0 || r < 0 || c >= cols || r >= rows) return -1
    return r * cols + c
  }

  /* The logo's drawing is off limits to the vines, so they grow out and
     around it instead of across it */
  const LOGO = -2
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = (c - 2 + 0.5) * cell
      const y = (r - 2 + 0.5) * cell
      if (insideOval(x, y, oval, 1, cell * 0.2)) occ[r * cols + c] = LOGO
    }

  const vines: Vine[] = []
  const leaves: Leaf[] = []
  const roses: Bloom[] = []
  const reach = Math.hypot(Math.max(oval.cx, w - oval.cx), Math.max(oval.cy, h - oval.cy))
  const speed = reach / (GROW * 0.8)

  type Tip = {
    x: number
    y: number
    a: number
    t: number
    vine: number
    parent: number
    steps: number
    depth: number
    side: number
    curl: number
  }
  const tips: Tip[] = []

  const startVine = (x: number, y: number, a: number, t: number, depth: number, parent: number) => {
    const id = vines.length
    vines.push({ pts: [{ x, y, t }], w: Math.max(1.1, vmin * (0.0034 - depth * 0.0005)) })
    tips.push({
      x,
      y,
      a,
      t,
      vine: id,
      parent,
      steps: 0,
      depth,
      side: rand() < 0.5 ? 1 : -1,
      curl: (rand() - 0.5) * 0.16,
    })
  }

  const tryRose = (x: number, y: number, r: number, t: number) => {
    if (insideOval(x, y, oval, 1, r * 1.05)) return false
    const span = Math.ceil(r / cell)
    const c0 = Math.floor(x / cell) + 2
    const r0 = Math.floor(y / cell) + 2
    for (let dy = -span; dy <= span; dy++)
      for (let dx = -span; dx <= span; dx++) {
        const c = c0 + dx
        const rr = r0 + dy
        if (c < 0 || rr < 0 || c >= cols || rr >= rows) continue
        if (roseOcc[rr * cols + c]) return false
      }
    const inner = Math.max(0, span - 2)
    for (let dy = -inner; dy <= inner; dy++)
      for (let dx = -inner; dx <= inner; dx++) {
        const c = c0 + dx
        const rr = r0 + dy
        if (c >= 0 && rr >= 0 && c < cols && rr < rows) roseOcc[rr * cols + c] = 1
      }
    roses.push({ x, y, r, rot: rand() * Math.PI * 2, t, kind: Math.floor(rand() * 6) })
    return true
  }

  /* A little curling tendril where a vine runs out of room */
  const addCurl = (tip: Tip) => {
    const pts: Pt[] = [{ x: tip.x, y: tip.y, t: tip.t }]
    let { x, y, a, t } = tip
    const dir = rand() < 0.5 ? 1 : -1
    const n = 12
    for (let j = 0; j < n; j++) {
      a += dir * (0.35 + j * 0.05)
      const s = step * 0.42 * (1 - j / (n + 4))
      x += Math.cos(a) * s
      y += Math.sin(a) * s
      t += s / speed
      pts.push({ x, y, t })
    }
    vines.push({ pts, w: Math.max(0.9, vmin * 0.0021) })
  }

  /* Shoots leave each sprig of the logo one after another */
  seeds.forEach((seed, i) => {
    startVine(seed.x, seed.y, seed.a + (rand() - 0.5) * 0.25, 0.05 + i * 0.035 + rand() * 0.05, 0, -1)
  })

  const MAX_POINTS = 11000
  let points = 0
  while (tips.length && points < MAX_POINTS) {
    /* always grow the tip that is furthest behind in time, so the garden spreads as one wave */
    let best = 0
    for (let i = 1; i < tips.length; i++) if (tips[i].t < tips[best].t) best = i
    const tip = tips[best]
    tips[best] = tips[tips.length - 1]
    tips.pop()

    const vine = vines[tip.vine]
    let placed = false
    for (let attempt = 0; attempt < 5 && !placed; attempt++) {
      const turn = attempt === 0 ? 0 : (attempt % 2 ? 1 : -1) * (0.55 + attempt * 0.25)
      const a =
        tip.a + turn + (rand() - 0.5) * 0.5 + tip.curl + Math.sin(tip.steps * 0.6 + tip.vine) * 0.1
      const nx = tip.x + Math.cos(a) * step
      const ny = tip.y + Math.sin(a) * step
      if (nx < -cell * 1.5 || nx > w + cell * 1.5 || ny < -cell * 1.5 || ny > h + cell * 1.5) break
      const k = cellOf(nx, ny)
      const owner = k >= 0 ? occ[k] : -1
      /* the first few steps may cross the sprig they leave from */
      const free =
        owner === -1 ||
        owner === tip.vine ||
        (tip.steps < 3 && owner === tip.parent)
      if (!free) continue
      placed = true
      const t = tip.t + (step / speed) * (1 + tip.depth * 0.04)
      vine.pts.push({ x: nx, y: ny, t })
      points++
      if (k >= 0 && owner !== LOGO) occ[k] = tip.vine
      tip.x = nx
      tip.y = ny
      tip.a = a
      tip.t = t
      tip.steps++
    }

    if (!placed || tip.steps > 90) {
      if (rand() < 0.72) {
        if (!tryRose(tip.x, tip.y, cell * (1.15 + rand() * 0.6), tip.t)) addCurl(tip)
      } else addCurl(tip)
      continue
    }

    /* leaves either side of the stem */
    if (tip.steps % 2 === 0 && rand() < 0.6 && !insideOval(tip.x, tip.y, oval, 1, cell * 0.9)) {
      tip.side = -tip.side
      leaves.push({
        x: tip.x,
        y: tip.y,
        len: cell * (0.55 + rand() * 0.35),
        rot: tip.a + tip.side * (0.75 + rand() * 0.45),
        t: tip.t,
      })
    }

    /* roses along the way, set just off the stem */
    if (tip.steps > 3 && rand() < 0.2) {
      const off = cell * 0.5 * (rand() < 0.5 ? 1 : -1)
      tryRose(
        tip.x - Math.sin(tip.a) * off,
        tip.y + Math.cos(tip.a) * off,
        cell * (0.9 + rand() * 0.5),
        tip.t + 0.05,
      )
    }

    /* branch */
    if (tip.steps > 2 && tips.length < 480 && rand() < 0.18 + (tip.depth === 0 ? 0.07 : 0)) {
      const dir = rand() < 0.5 ? 1 : -1
      startVine(
        tip.x,
        tip.y,
        tip.a + dir * (0.5 + rand() * 0.6),
        tip.t,
        Math.min(tip.depth + 1, 4),
        tip.vine,
      )
    }

    tips.push(tip)
  }

  /* Spread the timing so the last of the vines lands at GROW */
  const times = vines.flatMap((v) => v.pts.map((p) => p.t)).sort((a, b) => a - b)
  const t95 = times[Math.floor(times.length * 0.95)] || 1
  const k = GROW / t95
  const fit = (t: number) => Math.min(GROW + 0.3, t * k)
  vines.forEach((v) => v.pts.forEach((p) => (p.t = fit(p.t))))
  leaves.forEach((l) => (l.t = fit(l.t)))
  roses.forEach((r) => (r.t = fit(r.t)))

  return { vines, leaves, roses, carpet: growCarpet(seeds, oval, w, h) }
}

/* ---------- The carpet that guarantees full coverage ----------
   Foliage on a staggered (hexagonal) grid, each spot nudged a little so it
   doesn't look mechanical. On that grid every point of the screen lies
   within 0.577 × spacing of a grid point, plus at most 0.099 × spacing for
   the nudge: 0.676 in all. Each spot starts with a dark foliage patch of
   radius 0.72 × spacing, so the patches alone cover every point of every
   screen with nothing to see through. Dark leaves, an oxblood rose of
   varied size and a few bright leaves are layered over each patch, so what
   the eye sees is dense, mixed vegetation rather than flat colour. */
const CARPET_JITTER = 0.07 // how far a spot is nudged, as a share of the spacing, on each axis
const PATCH = 0.72 // the foliage patch at each spot, as a share of the spacing

function growCarpet(seeds: Seed[], oval: Oval, w: number, h: number) {
  const rand = makeRandom(2611)
  const vmin = Math.min(w, h)
  const s = Math.min(72, Math.max(34, vmin * 0.085))
  const rowH = s * 0.866
  const jitter = s * CARPET_JITTER

  const patches: Patch[] = []
  const leaves: Leaf[] = []
  const roses: Bloom[] = []

  /* How far each point is from the nearest sprig, so the carpet follows the vines */
  const far = Math.hypot(w, h)
  const fromSeeds = (x: number, y: number) => {
    let d = Infinity
    for (const sd of seeds) d = Math.min(d, Math.hypot(x - sd.x, y - sd.y))
    return d
  }
  let dmax = 1
  for (const [x, y] of [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ])
    dmax = Math.max(dmax, fromSeeds(x, y))

  const lastBloom = COVER_END - POP

  /* When each spot un-grows: the edges of the screen first, the middle (where
     the logo was) last, so the garden draws back the way it came. Within a
     spot the dark green underneath melts first, then the leaves, and the
     rose closes last, so the last thing to go anywhere is a flower. */
  let farC = 1
  for (const [x, y] of [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ])
    farC = Math.max(farC, Math.hypot(x - oval.cx, y - oval.cy))
  const outSpan = REVEAL - WILT - 0.12 - 0.1
  /* the far corners all start together, so the edges begin to clear at once */
  const leaveAt = (x: number, y: number) =>
    REVEAL_AT +
    (1 - Math.min(1, Math.hypot(x - oval.cx, y - oval.cy) / (farC * 0.8))) * outSpan +
    rand() * 0.1
  /* First lay out the spots, and give each one its place in the order the
     carpet blooms: outwards from the sprigs, following the vines, with the
     logo and a margin round it last, from its rim inwards, so no rose ever
     reaches the drawing early. */
  type Spot = { x: number; y: number; key: number; t: number }
  const spots: Spot[] = []
  for (let row = -1; row * rowH < h + rowH; row++) {
    for (let col = -1; col * s < w + s; col++) {
      const gx = col * s + (row % 2 ? s * 0.5 : 0)
      const gy = row * rowH
      const x = gx + (rand() - 0.5) * 2 * jitter
      const y = gy + (rand() - 0.5) * 2 * jitter
      const d = Math.min(1, fromSeeds(x, y) / Math.min(dmax, far))
      let key = Math.pow(d, 0.85) + (rand() - 0.5) * 0.08
      if (insideOval(x, y, oval, 1, s * 1.05)) {
        const rim = Math.hypot((x - oval.cx) / oval.rx, (y - oval.cy) / oval.ry)
        key = 10 + (1 - Math.min(1, rim)) + rand() * 0.04
      }
      spots.push({ x, y, key, t: 0 })
    }
  }
  /* Then space them evenly in time, in that order, so the same number of
     flowers open at every moment from the first to the last: no early gaps,
     no lull while the edges finish and no sudden burst over the logo */
  const first = COVER_START + 0.12 // the green under the first rose starts at COVER_START
  const order = spots.map((_, i) => i).sort((a, b) => spots[a].key - spots[b].key)
  order.forEach((idx, rank) => {
    const f = (rank + 0.5 + (rand() - 0.5) * 0.9) / order.length
    spots[idx].t = first + Math.min(1, Math.max(0, f)) * (lastBloom - first)
  })

  for (const { x, y, t } of spots) {
    {
      const out = leaveAt(x, y)
      patches.push({ x, y, r: s * PATCH, t: t - 0.12, out })
      /* dark leaves fanning out over the patch (the patch alone guarantees
         coverage, so two are plenty and keep each frame light) */
      for (let j = 0; j < 2; j++)
        leaves.push({
          x: x + (rand() - 0.5) * s * 0.35,
          y: y + (rand() - 0.5) * s * 0.35,
          len: s * (0.7 + rand() * 0.35),
          rot: rand() * Math.PI * 2,
          t: t - 0.1 + rand() * 0.06,
          dark: true,
          out: out + 0.04,
        })
      /* most spots open a rose, of varied size */
      if (rand() < 0.82)
        roses.push({
          x: x + (rand() - 0.5) * s * 0.2,
          y: y + (rand() - 0.5) * s * 0.2,
          r: s * (0.46 + rand() * 0.38),
          rot: rand() * Math.PI * 2,
          t,
          kind: Math.floor(rand() * 6),
          out: out + 0.12,
        })
      /* and a bright leaf now and then, laid over the rose's edge */
      if (rand() < 0.45)
        leaves.push({
          x: x + (rand() - 0.5) * s * 0.6,
          y: y + (rand() - 0.5) * s * 0.6,
          len: s * (0.45 + rand() * 0.3),
          rot: rand() * Math.PI * 2,
          t: t + 0.12 + rand() * 0.1,
          dark: false,
          out: out + 0.08,
        })
    }
  }
  /* later blooms land on top of earlier ones */
  const byTime = <T extends { t: number }>(a: T, b: T) => a.t - b.t
  patches.sort(byTime)
  leaves.sort(byTime)
  roses.sort(byTime)
  return { patches, leaves, roses }
}

/* ---------- The pictures ----------
   Each rose is a wobbly scalloped blob with a hand drawn swirl, like a
   rose cut from paper and drawn over with a pen. Six of them are drawn
   once and reused. They are fully opaque. */
const ROSE_SPRITE = 256
const ROSE_R = ROSE_SPRITE * 0.42

function drawRose(seed: number) {
  const rand = makeRandom(seed * 977 + 5)
  const c = document.createElement('canvas')
  c.width = ROSE_SPRITE
  c.height = ROSE_SPRITE
  const g = c.getContext('2d')
  if (!g) return c
  const S = ROSE_SPRITE
  const R = ROSE_R
  g.translate(S / 2, S / 2)

  const lobes = 6 + Math.floor(rand() * 3)
  const ph = rand() * Math.PI * 2
  const wob = [rand() * 6, rand() * 6, rand() * 6]
  g.beginPath()
  for (let i = 0; i <= 120; i++) {
    const th = (i / 120) * Math.PI * 2
    const scallop = Math.pow(Math.abs(Math.sin((th * lobes + ph) / 2)), 0.55)
    const r =
      R *
      (0.82 + 0.15 * scallop + 0.035 * Math.sin(th * 3 + wob[0]) + 0.02 * Math.sin(th * 7 + wob[1]))
    const x = Math.cos(th) * r
    const y = Math.sin(th) * r * (0.94 + 0.04 * Math.sin(wob[2]))
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.closePath()
  g.fillStyle = ROSE
  g.fill()

  /* a darker heart */
  g.beginPath()
  g.ellipse(R * 0.04, R * 0.02, R * 0.34, R * 0.3, rand(), 0, Math.PI * 2)
  g.fillStyle = ROSE_DEEP
  g.globalAlpha = 0.3
  g.fill()
  g.globalAlpha = 1

  g.strokeStyle = ROSE_LINE
  g.lineCap = 'round'
  g.lineJoin = 'round'

  /* the swirl: a wobbly spiral from the heart outwards */
  g.lineWidth = R * 0.075
  g.beginPath()
  const turns = 2.1 + rand() * 0.5
  const a0 = rand() * Math.PI * 2
  for (let i = 0; i <= 90; i++) {
    const u = i / 90
    const th = a0 + u * turns * Math.PI * 2
    const r = R * (0.05 + 0.6 * u) * (1 + 0.07 * Math.sin(u * 23 + a0))
    const x = Math.cos(th) * r + R * 0.03
    const y = Math.sin(th) * r * 0.92
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.stroke()

  /* two petal strokes near the rim */
  g.lineWidth = R * 0.06
  for (let k = 0; k < 2; k++) {
    const a = a0 + Math.PI * (0.6 + k * 0.9) + rand() * 0.5
    g.beginPath()
    g.arc(0, 0, R * (0.76 + rand() * 0.06), a, a + 0.7 + rand() * 0.4)
    g.stroke()
  }
  return c
}

const LEAF_W = 128
const LEAF_H = 64
function drawLeaf(color: string) {
  const c = document.createElement('canvas')
  c.width = LEAF_W
  c.height = LEAF_H
  const g = c.getContext('2d')
  if (!g) return c
  const L = LEAF_W - 4
  g.translate(2, LEAF_H / 2)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(L * 0.25, -L * 0.3, L * 0.7, -L * 0.24, L, 0)
  g.bezierCurveTo(L * 0.7, L * 0.2, L * 0.25, L * 0.26, 0, 0)
  g.fillStyle = color
  g.fill()
  return c
}

/* ---------- Painting ---------- */
type Art = { roses: CanvasImageSource[]; leaf: CanvasImageSource; darkLeaf: CanvasImageSource }
let art: Art | null = null
const getArt = (): Art =>
  (art ??= {
    roses: Array.from({ length: 6 }, (_, i) => drawRose(i + 1)),
    leaf: drawLeaf(LEAF),
    darkLeaf: drawLeaf(LEAF_DARK),
  })

/* Stamping a picture that is itself a canvas makes the browser copy it on
   every stamp, thousands of times a second here. Ready-made bitmaps are
   stamped without copying, so the pictures are turned into bitmaps while the
   visitor is still looking at the logo, before Enter. */
let artReady: Promise<void> | null = null
export function prepareArt() {
  if (artReady || typeof createImageBitmap !== 'function') return artReady
  const a = getArt()
  artReady = Promise.all([...a.roses, a.leaf, a.darkLeaf].map((c) => createImageBitmap(c as HTMLCanvasElement)))
    .then((b) => {
      art = { roses: b.slice(0, 6), leaf: b[6], darkLeaf: b[7] }
    })
    .catch(() => {})
  return artReady
}

/* How far a carpet item has closed up during the reveal: 0 = still open, 1 = gone */
const wilt = (out: number | undefined, c: number) =>
  out === undefined ? 0 : easeInOut(clamp01((c - out) / WILT))

function paintLeaf(g: CanvasRenderingContext2D, l: Leaf, c: number, dpr: number, img: CanvasImageSource) {
  const s = popOut(clamp01((c - l.t) / 0.32)) * (1 - wilt(l.out, c))
  const len = l.len * s
  if (len <= 0.5) return
  const cos = Math.cos(l.rot)
  const sin = Math.sin(l.rot)
  const k = len / (LEAF_W - 4)
  g.setTransform(dpr * cos * k, dpr * sin * k, -dpr * sin * k, dpr * cos * k, dpr * l.x, dpr * l.y)
  g.drawImage(img, -2, -LEAF_H / 2)
}

function paintRose(g: CanvasRenderingContext2D, r: Bloom, c: number, dpr: number) {
  const p = clamp01((c - r.t) / POP)
  const q = wilt(r.out, c)
  const s = popOut(p) * (1 - q)
  if (s <= 0.01) return
  /* it turns as it opens, and turns back the same way as it closes */
  const rot = r.rot - (1 - p) * 1.4 - q * 1.4
  /* the sprite's rose is ROSE_R across its widest scallop */
  const k = (r.r / ROSE_R) * s
  const cos = Math.cos(rot)
  const sin = Math.sin(rot)
  g.setTransform(dpr * cos * k, dpr * sin * k, -dpr * sin * k, dpr * cos * k, dpr * r.x, dpr * r.y)
  g.drawImage(getArt().roses[r.kind], -ROSE_SPRITE / 2, -ROSE_SPRITE / 2)
}

function paintPatch(g: CanvasRenderingContext2D, p: Patch, c: number, dpr: number) {
  const s = easeInOut(clamp01((c - p.t) / 0.3)) * (1 - wilt(p.out, c))
  if (s <= 0) return
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.beginPath()
  g.arc(p.x, p.y, p.r * s, 0, Math.PI * 2)
  g.fillStyle = VINE_DEEP
  g.fill()
}

/* Returns a painter for the three canvases. Items in the carpet that have
   finished opening are painted once onto the bottom canvas and left there,
   so each frame the carpet canvas above it only draws what is still moving. */
export function createPainter(
  settledCanvas: HTMLCanvasElement,
  carpetCanvas: HTMLCanvasElement,
  vineCanvas: HTMLCanvasElement,
  garden: Garden,
  w: number,
  h: number,
  dpr: number,
) {
  const g = carpetCanvas.getContext('2d')
  const v = vineCanvas.getContext('2d')
  if (!g || !v) return null
  const d = settledCanvas.getContext('2d')
  if (!d) return null
  d.setTransform(1, 0, 0, 1, 0, 0)
  d.clearRect(0, 0, settledCanvas.width, settledCanvas.height)
  const a = getArt()

  /* The carpet in drawing order: patch, then leaves, then rose, in time order */
  type Item = {
    t: number
    settle: number
    gone: number
    paint: (ctx: CanvasRenderingContext2D, c: number) => void
  }
  const items: Item[] = []
  garden.carpet.patches.forEach((p) =>
    items.push({ t: p.t, settle: p.t + 0.3, gone: p.out + WILT, paint: (ctx, c) => paintPatch(ctx, p, c, dpr) }),
  )
  garden.carpet.leaves.forEach((l) =>
    items.push({
      t: l.t,
      settle: l.t + 0.32,
      gone: (l.out ?? Infinity) + WILT,
      paint: (ctx, c) => paintLeaf(ctx, l, c, dpr, l.dark ? a.darkLeaf : a.leaf),
    }),
  )
  garden.carpet.roses.forEach((r) =>
    items.push({
      t: r.t,
      settle: r.t + POP,
      gone: (r.out ?? Infinity) + WILT,
      paint: (ctx, c) => paintRose(ctx, r, c, dpr),
    }),
  )
  /* Stable order by start time; an item never starts before one under it */
  items.sort((x, y) => x.t - y.t)
  let cached = 0

  const widths = Array.from(new Set(garden.vines.map((vn) => vn.w))).sort((x, y) => y - x)

  /* When the last vine, leaf or rose on the vines has finished growing */
  let vinesDone = 0
  for (const vn of garden.vines) vinesDone = Math.max(vinesDone, vn.pts[vn.pts.length - 1]?.t ?? 0)
  for (const l of garden.leaves) vinesDone = Math.max(vinesDone, l.t + 0.32)
  for (const r of garden.roses) vinesDone = Math.max(vinesDone, r.t + POP)

  /* Once every vine, leaf and rose on the vines has finished growing the
     picture is still, so it is painted once more and then left alone */
  let vinesPaintedAt = -1
  const paintVines = (c: number) => {
    const settled = Math.min(c, vinesDone)
    if (settled === vinesPaintedAt) return
    vinesPaintedAt = settled
    c = settled
    v.setTransform(1, 0, 0, 1, 0, 0)
    v.clearRect(0, 0, vineCanvas.width, vineCanvas.height)
    if (c <= 0) return
    v.setTransform(dpr, 0, 0, dpr, 0, 0)
    v.lineCap = 'round'
    v.lineJoin = 'round'
    v.strokeStyle = VINE
    for (const lw of widths) {
      v.lineWidth = lw
      v.beginPath()
      for (const vn of garden.vines) {
        if (vn.w !== lw) continue
        const pts = vn.pts
        if (pts[0].t > c || pts.length < 2) continue
        /* a smooth pen line through the midpoints, so the vine curves rather than zigzags */
        v.moveTo(pts[0].x, pts[0].y)
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i]
          const q = pts[i - 1]
          if (p.t <= c) {
            const nx = (q.x + p.x) / 2
            const ny = (q.y + p.y) / 2
            if (i === 1) v.lineTo(nx, ny)
            else v.quadraticCurveTo(q.x, q.y, nx, ny)
            if (i === pts.length - 1) v.lineTo(p.x, p.y)
            continue
          }
          const f = (c - q.t) / (p.t - q.t || 1)
          v.quadraticCurveTo(q.x, q.y, q.x + (p.x - q.x) * f, q.y + (p.y - q.y) * f)
          break
        }
      }
      v.stroke()
    }
    for (const l of garden.leaves) if (l.t < c) paintLeaf(v, l, c, dpr, a.leaf)
    for (const r of garden.roses) if (r.t < c) paintRose(v, r, c, dpr)
    v.setTransform(1, 0, 0, 1, 0, 0)
  }

  /* During the reveal everything is closing at once, so the cache is no use:
     each frame repaints whatever is still there, in the same order */
  let settledCleared = false
  const paintWilting = (c: number) => {
    /* from here on every item changes each frame, so the settled flowers are
       handed back to the carpet canvas and their own canvas is emptied */
    if (!settledCleared) {
      settledCleared = true
      d.setTransform(1, 0, 0, 1, 0, 0)
      d.clearRect(0, 0, settledCanvas.width, settledCanvas.height)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, carpetCanvas.width, carpetCanvas.height)
    for (const it of items) if (it.gone > c) it.paint(g, c)
    g.setTransform(1, 0, 0, 1, 0, 0)
  }

  const paintCarpet = (c: number) => {
    /* Paint every item that has finished opening, and everything under it,
       onto the settled canvas, once */
    let settledUpTo = cached
    while (settledUpTo < items.length && items[settledUpTo].settle <= c) settledUpTo++
    for (let i = cached; i < settledUpTo; i++) items[i].paint(d, c)
    cached = settledUpTo
    d.setTransform(1, 0, 0, 1, 0, 0)

    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, carpetCanvas.width, carpetCanvas.height)
    for (let i = cached; i < items.length; i++) {
      if (items[i].t >= c) break
      items[i].paint(g, c)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
  }

  return {
    paint(c: number) {
      if (c <= REVEAL_AT) {
        paintCarpet(c)
        paintVines(c)
        return
      }
      paintWilting(c)
      /* the vines draw back along the paths they grew on, in the first
         three quarters of the reveal, so they are gone before the last roses */
      const back = easeInOut(clamp01((c - REVEAL_AT) / (REVEAL * 0.75)))
      paintVines(vinesDone * (1 - back))
    },
    size: { w, h },
  }
}

