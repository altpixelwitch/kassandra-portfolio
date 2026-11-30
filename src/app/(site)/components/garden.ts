import { makeRandom } from './garden-random'
import {
  FOLIAGE_MAT_RADIUS,
  FOLIAGE_MAT_SIZE,
  LEAF_H,
  LEAF_SHAPES,
  LEAF_W,
  ROSE_R,
  ROSE_SPRITE,
  ROSE_TYPES,
  ROSE_VARIANTS,
  VINE,
  drawFoliageMats,
  drawLeaves,
  drawRoses,
} from './gardenArt'

/* ------------------------------------------------------------------
   The botanical entrance, drawn on three canvases. The pictures (roses in
   four kinds and three versions each, pointed leaves in three greens) are
   drawn in gardenArt.ts.

   Vines (top canvas): emerald vines set out from the sprigs already drawn
   in the KS XIII logo and curve outwards in long, slowly turning arcs,
   thorned, tapering from stem to tip, with tendrils curling off them and
   roses opening along the way.

   Carpet (two canvases below: the flowers still opening, and those that
   have settled): a carpet of foliage and roses grows in from the edges and
   corners of the screen along an uneven front, gathering in dense clusters
   in places and thinning to foliage in others, and closes over the logo
   last. Underneath it all is a layer of dark foliage patches on an
   overlapping grid sized for the screen, so by COVER_END every pixel of
   every screen is covered, with no gaps for the homepage to show through.
   Only then is the homepage revealed: the garden un-grows, each rose and
   leaf closing and shrinking away, from the edges back in towards the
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

/* The original roses retain the signature oxblood and the KS XIII logo is
   never modified. Darker foliage sits BELOW the roses, with no green disc
   graphics or loose leaves painted across the petals. */

type Pt = { x: number; y: number; t: number }
type Vine = { pts: Pt[]; w: number }
type Bloom = { x: number; y: number; r: number; rot: number; t: number; kind: number; out?: number }
/* look: which leaf picture (green × 3 + shape), see gardenArt.ts */
type Leaf = { x: number; y: number; len: number; rot: number; t: number; look: number; out?: number }
type Patch = { x: number; y: number; r: number; rot: number; variant: number; t: number; out: number }

/* Where a vine sets out from: a point on the logo and a direction */
export type Seed = { x: number; y: number; a: number }

/* The logo's oval on screen. Vines grow around it rather than across it,
   and the carpet closes over it last. */
export type Oval = { cx: number; cy: number; rx: number; ry: number }

/* A small hooked thorn on a vine */
type Thorn = { x: number; y: number; a: number; size: number; t: number }

export type Garden = {
  vines: Vine[]
  thorns: Thorn[]
  leaves: Leaf[]
  roses: Bloom[]
  carpet: { patches: Patch[]; leaves: Leaf[]; roses: Bloom[] }
  center: { x: number; y: number }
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
export { makeRandom }

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
/* The buds unfurl smoothly without the cartoonish bounce/overshoot. */
const unfold = (p: number) => {
  const t = clamp01(p)
  return t * t * (3 - 2 * t)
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

/* Which rose picture: a kind (bud, half-open, full, trailing) and one of
   its three versions. Weights lean towards full and half-open roses, with
   buds and trailing roses sprinkled through. */
function pickRose(rand: () => number, weights = [0.16, 0.3, 0.4, 0.14]) {
  let u = rand() * weights.reduce((a, b) => a + b, 0)
  let kind = 0
  while (kind < weights.length - 1 && u > weights[kind]) u -= weights[kind++]
  return kind * ROSE_VARIANTS + Math.floor(rand() * ROSE_VARIANTS)
}
const isBud = (pic: number) => Math.floor(pic / ROSE_VARIANTS) === ROSE_TYPES.bud
/* A leaf picture: green (0 brightest, 2 deepest) × shape */
const leafLook = (green: number, rand: () => number) => green * LEAF_SHAPES + Math.floor(rand() * LEAF_SHAPES)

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
  const thorns: Thorn[] = []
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
    /* each stem a little bolder or finer than the next, as a pen varies */
    vines.push({ pts: [{ x, y, t }], w: Math.max(1.1, vmin * (0.0034 - depth * 0.0005)) * (0.8 + rand() * 0.5) })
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
      curl: (rand() - 0.5) * 0.12,
    })
  }

  const tryRose = (x: number, y: number, r: number, t: number, weights?: number[]) => {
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
    const pic = pickRose(rand, weights)
    roses.push({ x, y, r: isBud(pic) ? r * 0.7 : r, rot: rand() * Math.PI * 2, t, kind: pic })
    return true
  }

  /* A rose on its own short stalk, curving off the stem at (x, y), with a
     pair of leaves at its base, so every rose on a vine is visibly held by
     it rather than floating beside it */
  const stalkRose = (x: number, y: number, a: number, dist: number, r: number, t: number, weights?: number[]) => {
    const bend = (rand() - 0.5) * 0.6
    const ex = x + Math.cos(a + bend * 0.5) * dist
    const ey = y + Math.sin(a + bend * 0.5) * dist
    if (!tryRose(ex, ey, r, t + 0.12, weights)) return false
    const pts: Pt[] = []
    for (let i = 0; i <= 5; i++) {
      const u = i / 5
      const sway = Math.sin(Math.PI * u) * dist * 0.18 * Math.sign(bend || 1)
      pts.push({
        x: x + (ex - x) * u - Math.sin(a) * sway,
        y: y + (ey - y) * u + Math.cos(a) * sway,
        t: t + u * 0.12,
      })
    }
    vines.push({ pts, w: Math.max(0.9, vmin * 0.0022) * (0.85 + rand() * 0.3) })
    for (const side of [1, -1])
      leaves.push({
        x: pts[2].x,
        y: pts[2].y,
        len: cell * (0.55 + rand() * 0.3),
        rot: a + side * (0.7 + rand() * 0.4),
        t: t + 0.06,
        look: leafLook(rand() < 0.7 ? 0 : 1, rand),
      })
    return true
  }

  /* Where a vine ends: a rose, with one or two smaller ones (often buds)
     gathered round it on their own stalks */
  const endCluster = (tip: { x: number; y: number; a: number; t: number }) => {
    if (!tryRose(tip.x, tip.y, cell * (1.15 + rand() * 0.6), tip.t)) return false
    const n = 1 + (rand() < 0.5 ? 1 : 0)
    for (let k = 0; k < n; k++)
      stalkRose(
        tip.x,
        tip.y,
        tip.a + (k ? -1 : 1) * (0.9 + rand() * 0.6),
        cell * (1.1 + rand() * 0.4),
        cell * (0.75 + rand() * 0.3),
        tip.t + 0.05,
        [0.45, 0.32, 0.13, 0.1],
      )
    return true
  }

  /* A curling tendril: it runs on almost straight, then winds tighter and
     tighter into a spiral, like a vine's tendril reaching for a hold */
  const addCurl = (x: number, y: number, a: number, t: number, length = 1) => {
    const pts: Pt[] = [{ x, y, t }]
    const dir = rand() < 0.5 ? 1 : -1
    const n = 18
    for (let j = 0; j < n; j++) {
      a += dir * (0.06 + Math.pow(j / n, 1.6) * 0.75)
      const s = step * 0.48 * length * (1 - (j / n) * 0.7)
      x += Math.cos(a) * s
      y += Math.sin(a) * s
      t += s / speed
      pts.push({ x, y, t })
    }
    vines.push({ pts, w: Math.max(0.8, vmin * 0.0018) })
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
      const a = tip.a + turn + (rand() - 0.5) * 0.16 + tip.curl + Math.sin(tip.steps * 0.35 + tip.vine) * 0.05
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
        if (!endCluster(tip)) addCurl(tip.x, tip.y, tip.a, tip.t)
      } else addCurl(tip.x, tip.y, tip.a, tip.t)
      continue
    }

    /* the stem's own slow, graceful turning: a gentle drift in its curve
       rather than a wobble at every step */
    tip.curl = Math.max(-0.14, Math.min(0.14, tip.curl + (rand() - 0.5) * 0.035))

    /* thorns along the main stems, hooked back along the vine */
    if (tip.depth <= 1 && tip.steps % 3 === 1 && rand() < 0.55) {
      tip.side = -tip.side
      thorns.push({ x: tip.x, y: tip.y, a: tip.a + Math.PI + tip.side * 2.3, size: vine.w * (2.2 + rand()), t: tip.t })
    }

    /* now and then a tendril curls off the side */
    if (tip.depth <= 2 && tip.steps > 4 && rand() < 0.05)
      addCurl(tip.x, tip.y, tip.a + (rand() < 0.5 ? 1 : -1) * (0.9 + rand() * 0.4), tip.t, 0.75)

    /* leaves either side of the stem */
    if (tip.steps % 2 === 0 && rand() < 0.6 && !insideOval(tip.x, tip.y, oval, 1, cell * 0.9)) {
      tip.side = -tip.side
      leaves.push({
        x: tip.x,
        y: tip.y,
        len: cell * (0.7 + rand() * 0.45),
        rot: tip.a + tip.side * (0.6 + rand() * 0.45),
        t: tip.t,
        look: leafLook(rand() < 0.75 ? 0 : 1, rand),
      })
    }

    /* roses along the way, each on a stalk curving off the stem */
    if (tip.steps > 3 && rand() < 0.14)
      stalkRose(
        tip.x,
        tip.y,
        tip.a + (rand() < 0.5 ? 1 : -1) * (0.7 + rand() * 0.4),
        cell * (0.9 + rand() * 0.4),
        cell * (0.9 + rand() * 0.5),
        tip.t,
      )

    /* branch */
    if (tip.steps > 2 && tips.length < 480 && rand() < 0.12 + (tip.depth === 0 ? 0.05 : 0)) {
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
  thorns.forEach((th) => (th.t = fit(th.t)))

  return { vines, thorns, leaves, roses, carpet: growCarpet(oval, w, h), center: { x: oval.cx, y: oval.cy } }
}

/* ---------- Original garden, professionally layered ----------
   Subtle clusters of the project's own pointed foliage (NOT green circles)
   overlap beneath the flowers to keep the entire screen covered, on the
   original staggered grid. The original rose drawings remain foreground. */
const CARPET_JITTER = 0.07
const PATCH = 1.10 // pointed-leaf mats overlap enough to hide all gaps

function growCarpet(oval: Oval, w: number, h: number) {
  const rand = makeRandom(2611)
  const vmin = Math.min(w, h)
  const s = Math.min(72, Math.max(34, vmin * 0.085))
  const rowH = s * 0.866
  const jitter = s * CARPET_JITTER

  const patches: Patch[] = []
  const leaves: Leaf[] = []
  const roses: Bloom[] = []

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
  /* A soft, uneven field over the screen, so the flowers gather: dense
     clusters in some places, looser in others, a few patches of foliage
     only. Smooth value noise on a coarse grid of about three spots. */
  const nCell = s * 3.2
  const nCols = Math.ceil(w / nCell) + 3
  const nVals = Array.from({ length: nCols * (Math.ceil(h / nCell) + 3) }, () => rand())
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const density = (x: number, y: number) => {
    const fx = x / nCell + 1
    const fy = y / nCell + 1
    const c0 = Math.floor(fx)
    const r0 = Math.floor(fy)
    const u = smooth(fx - c0)
    const v = smooth(fy - r0)
    const at = (c: number, r: number) => nVals[r * nCols + c] ?? 0.5
    const top = at(c0, r0) * (1 - u) + at(c0 + 1, r0) * u
    const bottom = at(c0, r0 + 1) * (1 - u) + at(c0 + 1, r0 + 1) * u
    return top * (1 - v) + bottom * v
  }

  /* Flowering starts around the drawn sprigs and spreads OUTWARDS, not
     from disconnected blotches at the screen edge. Keep the oval clear
     until the very last roses fold over it. */
  type Spot = { x: number; y: number; key: number; t: number }
  const spots: Spot[] = []
  for (let row = -1; row * rowH < h + rowH; row++) {
    for (let col = -1; col * s < w + s; col++) {
      const gx = col * s + (row % 2 ? s * 0.5 : 0)
      const gy = row * rowH
      const x = gx + (rand() - 0.5) * 2 * jitter
      const y = gy + (rand() - 0.5) * 2 * jitter
      /* Radial, organic spread from the emblem, with local irregularity. */
      let key =
        Math.min(1, Math.hypot(x - oval.cx, y - oval.cy) / farC) +
        (density(x * 1.7, y * 1.7) - 0.5) * 0.07 +
        (rand() - 0.5) * 0.035
      if (insideOval(x, y, oval, 1, s * 1.05)) {
        const rim = Math.hypot((x - oval.cx) / oval.rx, (y - oval.cy) / oval.ry)
        key = 10 + (1 - Math.min(1, rim)) + rand() * 0.04
      }
      spots.push({ x, y, key, t: 0 })
    }
  }
  /* Then space them evenly in time, in that order, so the same number of
     flowers open at every moment from the first to the last: no early gaps,
     no lull and no sudden burst over the logo */
  const first = COVER_START + 0.12 // the green under the first rose starts at COVER_START
  const order = spots.map((_, i) => i).sort((a, b) => spots[a].key - spots[b].key)
  order.forEach((idx, rank) => {
    const f = (rank + 0.5 + (rand() - 0.5) * 0.9) / order.length
    spots[idx].t = first + Math.min(1, Math.max(0, f)) * (lastBloom - first)
  })

  for (const { x, y, t } of spots) {
    const out = leaveAt(x, y)
    /* Over the logo and round it the carpet is always a dense cluster: it is
       the last thing to close and sits in the middle of the screen, and on
       phones and tablets it is a large share of the screen, so a loose patch
       there read as sparse */
    const ring = Math.hypot((x - oval.cx) / oval.rx, (y - oval.cy) / oval.ry)
    const lift = ring <= 1.15 ? 1 : ring >= 1.6 ? 0 : (1.6 - ring) / 0.45
    const dense = density(x, y) * (1 - lift) + (0.78 + density(x, y) * 0.22) * lift
    patches.push({ x, y, r: s * PATCH, rot: rand() * Math.PI * 2, variant: Math.floor(rand() * 6), t: t - 0.14, out })
    /* dark, pointed leaves over the patch: more of them where there are no
       roses, so the looser places read as foliage rather than gaps */
    const nLeaves = dense < 0.35 ? 3 : 2
    for (let j = 0; j < nLeaves; j++)
      leaves.push({
        x: x + (rand() - 0.5) * s * 0.4,
        y: y + (rand() - 0.5) * s * 0.4,
        len: s * (0.75 + rand() * 0.45),
        rot: rand() * Math.PI * 2,
        t: t - 0.1 + rand() * 0.06,
        look: leafLook(rand() < 0.4 ? 2 : 1, rand),
        out: out + 0.04,
      })
    /* roses gather where the field is dense and thin out where it is not */
    if (rand() < 0.2 + dense * 0.85) {
      const pic = pickRose(rand, dense > 0.6 ? [0.08, 0.32, 0.5, 0.1] : [0.26, 0.28, 0.24, 0.22])
      const size = s * (0.42 + rand() * 0.3 + dense * 0.18) * (isBud(pic) ? 0.75 : 1)
      roses.push({
        x: x + (rand() - 0.5) * s * 0.25,
        y: y + (rand() - 0.5) * s * 0.25,
        r: size,
        rot: rand() * Math.PI * 2,
        t,
        kind: pic,
        out: out + 0.12,
      })
      /* in the densest clusters a second, smaller rose tucks in beside it */
      if (dense > 0.72 && rand() < 0.45)
        roses.push({
          x: x + (rand() - 0.5) * s * 0.7,
          y: y + (rand() - 0.5) * s * 0.7,
          r: s * (0.3 + rand() * 0.15),
          rot: rand() * Math.PI * 2,
          t: t + 0.06,
          kind: pickRose(rand, [0.4, 0.4, 0.1, 0.1]),
          out: out + 0.14,
        })
    }
    /* No random foreground leaves: they were crossing through flowers. */
  }
  /* later blooms land on top of earlier ones */
  const byTime = <T extends { t: number }>(a: T, b: T) => a.t - b.t
  patches.sort(byTime)
  leaves.sort(byTime)
  roses.sort(byTime)
  return { patches, leaves, roses }
}

/* ---------- Painting ---------- */
type Art = { roses: CanvasImageSource[]; leaves: CanvasImageSource[]; mats: CanvasImageSource[] }
let art: Art | null = null
const getArt = (): Art => {
  if (!art) {
    const leaves = drawLeaves()
    art = { roses: drawRoses(), leaves, mats: drawFoliageMats(leaves) }
  }
  return art
}

/* Stamping a picture that is itself a canvas makes the browser copy it on
   every stamp, thousands of times a second here. Ready-made bitmaps are
   stamped without copying, so the pictures are turned into bitmaps while the
   visitor is still looking at the logo, before Enter. */
let artReady: Promise<void> | null = null
export function prepareArt() {
  if (artReady || typeof createImageBitmap !== 'function') return artReady
  const a = getArt()
  const n = a.roses.length
  const m = a.leaves.length
  artReady = Promise.all([...a.roses, ...a.leaves, ...a.mats].map((c) => createImageBitmap(c as HTMLCanvasElement)))
    .then((b) => {
      art = { roses: b.slice(0, n), leaves: b.slice(n, n + m), mats: b.slice(n + m) }
    })
    .catch(() => {})
  return artReady
}

/* How far a carpet item has closed up during the reveal: 0 = still open, 1 = gone */
const wilt = (out: number | undefined, c: number) =>
  out === undefined ? 0 : easeInOut(clamp01((c - out) / WILT))

function paintLeaf(g: CanvasRenderingContext2D, l: Leaf, c: number, dpr: number, img: CanvasImageSource) {
  const s = unfold((c - l.t) / 0.36) * (1 - wilt(l.out, c))
  const len = l.len * s
  if (len <= 0.5) return
  const cos = Math.cos(l.rot)
  const sin = Math.sin(l.rot)
  const k = len / (LEAF_W - 4)
  g.setTransform(dpr * cos * k, dpr * sin * k, -dpr * sin * k, dpr * cos * k, dpr * l.x, dpr * l.y)
  g.drawImage(img, -2, -LEAF_H / 2)
}

function paintRose(
  g: CanvasRenderingContext2D, r: Bloom, c: number, dpr: number,
  center?: Garden['center'], retreat = 0,
) {
  const p = clamp01((c - r.t) / POP)
  const q = wilt(r.out, c)
  const s = unfold(p) * (1 - q)
  if (s <= 0.01) return
  /* Petals unfurl without bouncing, and curl shut on the return. */
  const rot = r.rot - (1 - p) * 0.35 + q * 0.22
  const k = (r.r / ROSE_R) * s
  const cos = Math.cos(rot)
  const sin = Math.sin(rot)
  const fold = Math.max(q, retreat) * 0.65
  const x = center ? r.x + (center.x - r.x) * fold : r.x
  const y = center ? r.y + (center.y - r.y) * fold : r.y
  g.setTransform(dpr * cos * k, dpr * sin * k, -dpr * sin * k, dpr * cos * k, dpr * x, dpr * y)
  g.drawImage(getArt().roses[r.kind], -ROSE_SPRITE / 2, -ROSE_SPRITE / 2)
}

function paintPatch(
  g: CanvasRenderingContext2D, p: Patch, c: number, dpr: number,
  center: Garden['center'],
) {
  const q = wilt(p.out, c)
  const s = unfold((c - p.t) / 0.35) * (1 - q)
  if (s <= 0.001) return
  const rot = p.rot + q * 0.35
  const k = (p.r / FOLIAGE_MAT_RADIUS) * s
  const cos = Math.cos(rot)
  const sin = Math.sin(rot)
  const x = p.x + (center.x - p.x) * q * 0.55
  const y = p.y + (center.y - p.y) * q * 0.55
  g.setTransform(dpr * cos * k, dpr * sin * k, -dpr * sin * k, dpr * cos * k, dpr * x, dpr * y)
  g.drawImage(getArt().mats[p.variant], -FOLIAGE_MAT_SIZE / 2, -FOLIAGE_MAT_SIZE / 2)
}

/* Returns a painter for the four canvases, bottom to top:
   - ground: the dark foliage patches that guarantee full coverage
   - vines: so stems run over the foliage but pass behind the roses
   - settled: roses and leaves that have finished opening, painted once
   - carpet: roses and leaves still opening, redrawn each frame */
export function createPainter(
  groundCanvas: HTMLCanvasElement,
  settledCanvas: HTMLCanvasElement,
  carpetCanvas: HTMLCanvasElement,
  vineCanvas: HTMLCanvasElement,
  flowerCanvas: HTMLCanvasElement,
  garden: Garden,
  w: number,
  h: number,
  dpr: number,
) {
  const g = carpetCanvas.getContext('2d')
  const v = vineCanvas.getContext('2d')
  const f = flowerCanvas.getContext('2d')
  if (!g || !v || !f) return null
  const d = settledCanvas.getContext('2d')
  const gr = groundCanvas.getContext('2d')
  if (!d || !gr) return null
  for (const [ctx, cv] of [
    [d, settledCanvas],
    [gr, groundCanvas],
  ] as const) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, cv.width, cv.height)
  }

  /* The ground patches only ever grow while the garden grows, and they are
     all one colour, so each frame simply paints the growing ones again,
     larger, over themselves: nothing on the ground canvas is ever cleared */
  const patches = garden.carpet.patches // already in time order
  let groundFrom = 0
  const paintGround = (c: number) => {
    while (groundFrom < patches.length && patches[groundFrom].t + 0.3 <= c) {
      paintPatch(gr, patches[groundFrom], c, dpr, garden.center)
      groundFrom++
    }
    for (let i = groundFrom; i < patches.length && patches[i].t < c; i++) paintPatch(gr, patches[i], c, dpr, garden.center)
    gr.setTransform(1, 0, 0, 1, 0, 0)
  }

  /* The carpet's leaves and roses in drawing order, in time order */
  type Item = {
    t: number
    settle: number
    gone: number
    paint: (ctx: CanvasRenderingContext2D, c: number) => void
  }
  const items: Item[] = []
  garden.carpet.leaves.forEach((l) =>
    items.push({
      t: l.t,
      settle: l.t + 0.32,
      gone: (l.out ?? Infinity) + WILT,
      paint: (ctx, c) => paintLeaf(ctx, l, c, dpr, getArt().leaves[l.look]),
    }),
  )
  /* Roses belong on the topmost flower canvas, never in the mixed leaf
     cache where later leaves could pierce or obscure the petals. */
  /* Stable order by start time; an item never starts before one under it */
  items.sort((x, y) => x.t - y.t)
  let cached = 0


  /* When the last vine, leaf or rose on the vines has finished growing */
  let vinesDone = 0
  for (const vn of garden.vines) vinesDone = Math.max(vinesDone, vn.pts[vn.pts.length - 1]?.t ?? 0)
  for (const l of garden.leaves) vinesDone = Math.max(vinesDone, l.t + 0.32)
  for (const r of garden.roses) vinesDone = Math.max(vinesDone, r.t + POP)
  for (const th of garden.thorns) vinesDone = Math.max(vinesDone, th.t + 0.25)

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
    /* Each vine is drawn in four lengths, each thinner than the last, so it
       tapers from a firm stem to a fine tip like a pen stroke. Lengths of
       the same width are drawn together. */
    const byWidth = new Map<number, Path2D>()
    for (const vn of garden.vines) {
      const pts = vn.pts
      if (pts[0].t > c || pts.length < 2) continue
      const n = pts.length - 1
      for (let k = 0; k < 4; k++) {
        const i0 = Math.floor((k * n) / 4)
        const i1 = Math.max(i0 + 1, Math.floor(((k + 1) * n) / 4))
        if (pts[i0].t > c) break
        const lw = Math.round(vn.w * (1.15 - 0.2 * k) * 4) / 4
        let path = byWidth.get(lw)
        if (!path) byWidth.set(lw, (path = new Path2D()))
        /* a smooth pen line through the midpoints, so the vine curves rather than zigzags */
        path.moveTo(pts[i0].x, pts[i0].y)
        for (let i = i0 + 1; i <= i1; i++) {
          const p = pts[i]
          const q = pts[i - 1]
          if (p.t <= c) {
            if (i === i1) path.quadraticCurveTo(q.x, q.y, p.x, p.y)
            else path.quadraticCurveTo(q.x, q.y, (q.x + p.x) / 2, (q.y + p.y) / 2)
            continue
          }
          const f = (c - q.t) / (p.t - q.t || 1)
          path.lineTo(q.x + (p.x - q.x) * f, q.y + (p.y - q.y) * f)
          break
        }
      }
    }
    for (const [lw, path] of byWidth) {
      v.lineWidth = lw
      v.stroke(path)
    }
    /* thorns: small hooked triangles, pointing back along the stem */
    v.fillStyle = VINE
    v.beginPath()
    for (const th of garden.thorns) {
      if (th.t > c) continue
      const grow = Math.min(1, (c - th.t) / 0.25)
      const L = th.size * grow
      const nx = Math.cos(th.a + Math.PI / 2) * L * 0.32
      const ny = Math.sin(th.a + Math.PI / 2) * L * 0.32
      v.moveTo(th.x + nx, th.y + ny)
      v.quadraticCurveTo(
        th.x + Math.cos(th.a) * L * 0.5 + nx * 0.4,
        th.y + Math.sin(th.a) * L * 0.5 + ny * 0.4,
        th.x + Math.cos(th.a - 0.25) * L,
        th.y + Math.sin(th.a - 0.25) * L,
      )
      v.lineTo(th.x - nx, th.y - ny)
      v.closePath()
    }
    v.fill()
    for (const l of garden.leaves) if (l.t < c) paintLeaf(v, l, c, dpr, getArt().leaves[l.look])
    /* All flowers are moved to the final top layer below. */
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
    /* the ground shrinks away with the rest, so it is repainted each frame too */
    gr.setTransform(1, 0, 0, 1, 0, 0)
    gr.clearRect(0, 0, groundCanvas.width, groundCanvas.height)
    for (const p of patches) if (p.out + WILT > c) paintPatch(gr, p, c, dpr, garden.center)
    gr.setTransform(1, 0, 0, 1, 0, 0)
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

  /* Dedicated flower layer: ALL roses paint above ALL leaves and vines.
     This fixes the random leaves that appeared to grow through the petals.
     Existing rose sprites stay unchanged, just composited correctly. */
  const paintFlowers = (c: number) => {
    f.setTransform(1, 0, 0, 1, 0, 0)
    f.clearRect(0, 0, flowerCanvas.width, flowerCanvas.height)
    const back = c > REVEAL_AT
      ? easeInOut(clamp01((c - REVEAL_AT) / (REVEAL * 0.75)))
      : 0
    const vineClock = c > REVEAL_AT ? vinesDone * (1 - back) : c
    for (const rose of garden.roses) {
      if (rose.t <= vineClock) paintRose(f, rose, vineClock, dpr, garden.center, back)
    }
    for (const rose of garden.carpet.roses) {
      if (rose.t <= c && (rose.out === undefined || c < rose.out + WILT)) {
        paintRose(f, rose, c, dpr, garden.center)
      }
    }
    f.setTransform(1, 0, 0, 1, 0, 0)
  }

  return {
    paint(c: number) {
      if (c <= REVEAL_AT) {
        paintGround(c)
        paintCarpet(c)
        paintVines(c)
        paintFlowers(c)
        return
      }
      paintWilting(c)
      /* Vines recede along their original paths towards the emblem. */
      const back = easeInOut(clamp01((c - REVEAL_AT) / (REVEAL * 0.75)))
      paintVines(vinesDone * (1 - back))
      paintFlowers(c)
    },
    size: { w, h },
  }
}

