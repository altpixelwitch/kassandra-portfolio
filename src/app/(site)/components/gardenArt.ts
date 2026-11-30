/* ------------------------------------------------------------------
   The opening garden's pictures: roses and leaves, drawn once in code as
   if by hand, then stamped many times by garden.ts.

   Not realistic, just not mechanical. There are four kinds of rose (a
   small bud, a half-open cup, a fuller rose and a trailing rose on its own
   stem), each drawn in three versions so no single flower repeats too
   often. Within each, the petals are uneven: lobes of different sizes, a
   squashed or open petal here and there, centres that are a tight spiral,
   a loose one, off-centre, or no spiral at all. Lines are drawn like a pen,
   thicker and thinner along their length and broken in places, and a few
   roses carry a darker fold or two inside their petals.

   Colour stays flat, like cut paper. Every rose is filled with exactly the
   red of "STANLEY SHOSTLE" (#761725) and its lines and inner shadows are
   only darker shades of it. Leaves are long and pointed, in a muted jade
   (#519B80) and two shades of it, with a midrib.
   ------------------------------------------------------------------ */

import { makeRandom } from './garden-random'

export const ROSE = '#761725' // exactly --oxblood-bright, the red of "STANLEY SHOSTLE"
const ROSE_MID = '#67131f' // the same red in shadow, for petals further back
const ROSE_LINE = '#4f0e19' // pen lines
const ROSE_DEEP = '#3d0a13' // the darkest hollows
const ROSE_SHADOW = '#56101c' // the shade a petal casts on the one beneath it

/* Blackened ivy, deep jade and restrained antique-bronze leaf veins.
   The cream KS XIII original remains untouched and visually distinct. */
export const VINE = '#456b54' // visible hand-inked stems, not neon green
const LEAF_GREENS = ['#425f4c', '#34523f', '#263f33']
const LEAF_RIB = ['#806a50', '#60715a', '#465c4b']

/* Each rose picture is a square; the rose itself is ROSE_R from its centre
   to its widest petal, which is how garden.ts sizes it */
export const ROSE_SPRITE = 256
export const ROSE_R = ROSE_SPRITE * 0.42
export const ROSE_TYPES = { bud: 0, halfOpen: 1, full: 2, trailing: 3 } as const
export const ROSE_VARIANTS = 3
export const LEAF_W = 128
export const LEAF_H = 48
export const LEAF_SHAPES = 3

type G = CanvasRenderingContext2D
type R = () => number
type P = [number, number]

/* A pen line: its width swells and thins along the way, like a nib */
function pen(g: G, pts: P[], w0: number, w1: number, color: string, rand: R) {
  if (pts.length < 2) return
  g.strokeStyle = color
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const n = pts.length - 1
  for (let i = 0; i < n; i++) {
    const u = i / n
    const swell = Math.sin(Math.PI * u) * 0.35 + 0.8 + (rand() - 0.5) * 0.15
    g.lineWidth = Math.max(0.6, (w0 + (w1 - w0) * u) * swell)
    g.beginPath()
    g.moveTo(pts[i][0], pts[i][1])
    g.lineTo(pts[i + 1][0], pts[i + 1][1])
    g.stroke()
  }
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number, n: number, wob = 0, rand?: R): P[] {
  const out: P[] = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    const rr = r * (1 + (rand ? (rand() - 0.5) * wob : 0))
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr])
  }
  return out
}

/* An uneven, scalloped petal outline: lobes of different widths and depths,
   one sometimes pushed out or squashed in, the whole thing a little squashed */
function petalRing(cx: number, cy: number, r: number, lobes: number, rand: R, squash: number, rough: number): P[] {
  const widths = Array.from({ length: lobes }, () => 0.7 + rand() * 0.6)
  const total = widths.reduce((a, b) => a + b, 0)
  const depth = widths.map(() => 0.08 + rand() * 0.12)
  const odd = Math.floor(rand() * lobes) // one petal opens wider or folds in
  const oddK = rand() < 0.5 ? 1.12 : 0.88
  const start = rand() * Math.PI * 2
  const pts: P[] = []
  let a = start
  widths.forEach((wd, i) => {
    const span = (wd / total) * Math.PI * 2
    const steps = 10
    for (let s = 0; s < steps; s++) {
      const u = s / steps
      const bulge = Math.sin(Math.PI * u) ** 0.7
      const k = (1 - depth[i] + depth[i] * bulge) * (i === odd ? oddK : 1) * (1 + (rand() - 0.5) * rough)
      const th = a + span * u
      pts.push([cx + Math.cos(th) * r * k, cy + Math.sin(th) * r * k * squash])
    }
    a += span
  })
  return pts
}

function fillPath(g: G, pts: P[], color: string) {
  g.beginPath()
  g.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1])
  g.closePath()
  g.fillStyle = color
  g.fill()
}

/* The same petal shape shifted a little down and across, filled dark:
   drawn just before the petal itself, it leaves a thin crescent of shadow
   showing beneath one side, so the rings of petals sit on top of each other */
function shadowUnder(g: G, pts: P[], dx: number, dy: number) {
  fillPath(
    g,
    pts.map(([x, y]) => [x + dx, y + dy] as P),
    ROSE_SHADOW,
  )
}

/* Draws an outline in broken pen strokes, leaving some of it undrawn */
function brokenOutline(g: G, pts: P[], w: number, rand: R, keep = 0.75) {
  const n = pts.length
  let i = 0
  while (i < n) {
    const len = 6 + Math.floor(rand() * 14)
    if (rand() < keep) {
      const seg = []
      for (let j = 0; j <= len && i + j <= n; j++) seg.push(pts[(i + j) % n])
      pen(g, seg, w * (0.6 + rand() * 0.6), w * (0.6 + rand() * 0.6), ROSE_LINE, rand)
    }
    i += len
  }
}

/* The heart of a rose: a tight spiral, a loose one, off-centre, or just a
   few cupped strokes */
function heart(g: G, cx: number, cy: number, r: number, style: number, rand: R) {
  if (style === 3) {
    for (let k = 0; k < 3; k++) {
      const rr = r * (0.25 + k * 0.22)
      const a0 = rand() * Math.PI * 2
      pen(g, arc(cx + (rand() - 0.5) * r * 0.15, cy, rr, a0, a0 + 2.2 + rand() * 1.2, 14), r * 0.11, r * 0.05, ROSE_LINE, rand)
    }
    return
  }
  const turns = style === 0 ? 2.4 + rand() * 0.5 : 1.3 + rand() * 0.4
  const reach = style === 0 ? 0.75 : 1
  const ox = style === 2 ? (rand() - 0.5) * r * 0.5 : 0
  const oy = style === 2 ? (rand() - 0.5) * r * 0.4 : 0
  const a0 = rand() * Math.PI * 2
  const pts: P[] = []
  for (let i = 0; i <= 70; i++) {
    const u = i / 70
    const th = a0 + u * turns * Math.PI * 2
    const rr = r * reach * (0.06 + 0.94 * u) * (1 + 0.1 * Math.sin(u * 19 + a0))
    pts.push([cx + ox * (1 - u) + Math.cos(th) * rr, cy + oy * (1 - u) + Math.sin(th) * rr * 0.9])
  }
  pen(g, pts, r * 0.08, r * 0.15, ROSE_LINE, rand)
}

/* A few darker folds inside the petals: short curves that follow the
   petal round, thick in the middle and fading at both ends */
function folds(g: G, cx: number, cy: number, r: number, count: number, squash: number, rand: R) {
  for (let k = 0; k < count; k++) {
    const a = rand() * Math.PI * 2
    const rr = r * (0.66 + rand() * 0.18)
    const span = 0.35 + rand() * 0.35
    const pts: P[] = []
    for (let i = 0; i <= 10; i++) {
      const th = a + span * (i / 10)
      const lift = Math.sin(Math.PI * (i / 10)) * r * 0.04
      pts.push([cx + Math.cos(th) * (rr - lift), cy + Math.sin(th) * (rr - lift) * squash])
    }
    const mid = Math.floor(pts.length / 2)
    pen(g, pts.slice(0, mid + 1), r * 0.008, r * 0.03, ROSE_DEEP, rand)
    pen(g, pts.slice(mid), r * 0.03, r * 0.008, ROSE_DEEP, rand)
  }
}

/* ---------- The four kinds of rose ---------- */

function fullRose(g: G, cx: number, cy: number, R: number, rand: R, v: number) {
  const squash = 0.86 + rand() * 0.14
  const outer = petalRing(cx, cy, R * (0.93 + rand() * 0.07), 5 + Math.floor(rand() * 3), rand, squash, 0.05)
  fillPath(g, outer, ROSE)
  brokenOutline(g, outer, R * 0.05, rand, 0.7)
  /* the lines between the outer petals */
  for (let k = 0; k < 5; k++) {
    if (rand() < 0.3) continue
    const a = rand() * Math.PI * 2
    const pts = arc(cx, cy, 0, a, a, 1)
    pts[0] = [cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88 * squash]
    pts[1] = [cx + Math.cos(a + 0.12) * R * 0.6, cy + Math.sin(a + 0.12) * R * 0.6 * squash]
    pen(g, pts, R * 0.05, R * 0.015, ROSE_LINE, rand)
  }
  if (v !== 1) folds(g, cx, cy, R, 2 + Math.floor(rand() * 2), squash, rand)
  /* a second ring of petals, a little off-centre, in shadow */
  const ox = (rand() - 0.5) * R * 0.14
  const oy = (rand() - 0.5) * R * 0.12
  const mid = petalRing(cx + ox, cy + oy, R * (0.6 + rand() * 0.08), 4 + Math.floor(rand() * 3), rand, squash, 0.08)
  const light = rand() * Math.PI * 2 // the side the shadows fall towards
  shadowUnder(g, mid, Math.cos(light) * R * 0.07, Math.sin(light) * R * 0.07)
  fillPath(g, mid, ROSE_MID)
  brokenOutline(g, mid, R * 0.045, rand, 0.8)
  /* the inner cup */
  const cup = petalRing(cx + ox * 1.3, cy + oy * 1.3, R * (0.34 + rand() * 0.06), 3 + Math.floor(rand() * 2), rand, squash, 0.1)
  shadowUnder(g, cup, Math.cos(light) * R * 0.06, Math.sin(light) * R * 0.06)
  fillPath(g, cup, ROSE)
  brokenOutline(g, cup, R * 0.04, rand, 0.85)
  heart(g, cx + ox * 1.5, cy + oy * 1.5, R * 0.3, [0, 1, 2][v] ?? 0, rand)
}

function halfOpenRose(g: G, cx: number, cy: number, R: number, rand: R, v: number) {
  const lean = (rand() - 0.5) * 0.25
  g.save()
  g.translate(cx, cy)
  g.rotate(lean)
  /* the back petals, rising behind the cup */
  const back = petalRing(0, -R * 0.12, R * 0.82, 5, rand, 0.62, 0.06)
  fillPath(g, back, ROSE_MID)
  brokenOutline(g, back, R * 0.045, rand, 0.65)
  /* the open mouth of the cup, dark inside, with a small heart */
  g.beginPath()
  g.ellipse(0, -R * 0.2, R * 0.52, R * 0.22, 0, 0, Math.PI * 2)
  g.fillStyle = ROSE_DEEP
  g.fill()
  heart(g, (rand() - 0.5) * R * 0.15, -R * 0.2, R * 0.22, v === 2 ? 3 : 1, rand)
  /* two or three front petals wrapping round, their top edges wavy */
  const petals = 2 + (v === 0 ? 1 : 0)
  for (let k = 0; k < petals; k++) {
    const side = petals === 2 ? (k ? 1 : -1) : k - 1
    const x0 = -R * 0.78 + side * R * 0.18
    const x1 = R * 0.78 + side * R * 0.18
    const top = -R * (0.18 - k * 0.04) + (rand() - 0.5) * R * 0.06
    const bottom = R * (0.72 + rand() * 0.1)
    const pts: P[] = []
    for (let i = 0; i <= 16; i++) {
      const u = i / 16
      const x = x0 + (x1 - x0) * u
      pts.push([x, top + Math.sin(u * Math.PI * (2 + k)) * R * 0.05 + (rand() - 0.5) * R * 0.02])
    }
    for (let i = 0; i <= 16; i++) {
      const u = i / 16
      const th = u * Math.PI
      pts.push([Math.cos(th) * (x1 - x0) * 0.5 + (x0 + x1) * 0.5, top + Math.sin(th) * (bottom - top) * (0.95 + rand() * 0.06)])
    }
    /* each front petal throws a little shadow up onto what lies behind it */
    shadowUnder(g, pts, R * (rand() - 0.5) * 0.04, -R * 0.06)
    fillPath(g, pts, ROSE)
    pen(g, pts.slice(0, 17), R * 0.05, R * 0.03, ROSE_LINE, rand)
    if (rand() < 0.7) brokenOutline(g, pts.slice(17), R * 0.04, rand, 0.6)
    /* the petal's lip turning outwards at one end */
    const end = rand() < 0.5 ? 0 : 16
    const [lx, ly] = pts[end]
    const dir = end === 0 ? -1 : 1
    const lip: P[] = [
      [lx - dir * R * 0.16, ly + R * 0.02],
      [lx + dir * R * 0.02, ly - R * 0.1],
      [lx + dir * R * 0.1, ly + R * 0.04],
      [lx - dir * R * 0.05, ly + R * 0.12],
    ]
    fillPath(g, lip, ROSE)
    pen(g, lip.slice(0, 3), R * 0.045, R * 0.02, ROSE_LINE, rand)
  }
  /* a fold or two curving down the front, following the cup */
  for (let k = 0; k < 1 + Math.floor(rand() * 2); k++) {
    const x = (rand() - 0.5) * R * 0.9
    const pts: P[] = []
    for (let i = 0; i <= 10; i++) {
      const u = i / 10
      pts.push([x * (1 - u * 0.35) + Math.sin(u * Math.PI) * R * 0.06 * (x > 0 ? 1 : -1), R * (0.05 + u * 0.5)])
    }
    pen(g, pts, R * 0.03, R * 0.008, ROSE_DEEP, rand)
  }
  g.restore()
}

function pointedLeaf(g: G, x: number, y: number, len: number, a: number, color: string, rib: string, rand: R) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  const w = len * (0.16 + rand() * 0.06)
  const bend = (rand() - 0.5) * len * 0.12
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(len * 0.3, -w * 1.1, len * 0.75, -w * 0.6 + bend, len, bend)
  g.bezierCurveTo(len * 0.72, w * 0.7 + bend, len * 0.28, w * 1.05, 0, 0)
  g.fillStyle = color
  g.fill()
  pen(g, [[len * 0.04, 0], [len * 0.5, bend * 0.4], [len * 0.88, bend * 0.9]], len * 0.035, len * 0.01, rib, rand)
  g.restore()
}

function bud(g: G, cx: number, cy: number, R: number, rand: R, v: number) {
  const lean = (rand() - 0.5) * 0.5
  g.save()
  g.translate(cx, cy + R * 0.15)
  g.rotate(lean)
  /* sepals, long and pointed, curling away from the base */
  const n = 3 + (v === 1 ? 1 : 0)
  for (let k = 0; k < n; k++) {
    const a = Math.PI * 0.5 + (k - (n - 1) / 2) * 0.7 + (rand() - 0.5) * 0.2
    pointedLeaf(g, 0, R * 0.25, R * (0.5 + rand() * 0.25), a, LEAF_GREENS[k % 2], LEAF_RIB[k % 2], rand)
  }
  /* the closed bud: a teardrop, tip up, a little lopsided */
  const tip = -R * (0.8 + rand() * 0.12)
  const bw = R * (0.42 + rand() * 0.08)
  const skew = (rand() - 0.5) * R * 0.18
  const pts: P[] = []
  for (let i = 0; i <= 40; i++) {
    const th = (i / 40) * Math.PI * 2
    const yy = Math.sin(th)
    const x = Math.cos(th) * bw * (yy < 0 ? 1 + yy * 0.55 : 1)
    const y = yy < 0 ? -yy * tip : yy * R * 0.35
    pts.push([x + (yy < 0 ? -yy * skew : 0), y + R * 0.05])
  }
  fillPath(g, pts, ROSE)
  brokenOutline(g, pts, R * 0.05, rand, 0.8)
  /* the wrapped petal edge across it */
  pen(g, [[-bw * 0.9, R * 0.05], [-bw * 0.1, -R * 0.15], [bw * 0.5, tip * 0.55], [skew * 0.8, tip * 0.95]], R * 0.06, R * 0.02, ROSE_LINE, rand)
  if (v !== 2) pen(g, [[bw * 0.85, R * 0.1], [bw * 0.3, -R * 0.1]], R * 0.04, R * 0.015, ROSE_DEEP, rand)
  g.restore()
}

function trailingRose(g: G, cx: number, cy: number, R: number, rand: R, v: number) {
  /* a stem curling in from one side, thorned, with a pointed leaf */
  const sx = cx - R * (0.95 - rand() * 0.1)
  const sy = cy + R * (0.75 + rand() * 0.1)
  const stem: P[] = []
  const hx = cx + R * 0.15
  const hy = cy - R * 0.1
  for (let i = 0; i <= 18; i++) {
    const u = i / 18
    const x = sx + (hx - sx) * u
    const y = sy + (hy - sy) * u - Math.sin(Math.PI * u) * R * (0.35 + rand() * 0.02)
    stem.push([x, y])
  }
  pen(g, stem, R * 0.07, R * 0.035, VINE, rand)
  for (const u of [0.3, 0.6]) {
    const i = Math.floor(u * 18)
    const [x, y] = stem[i]
    const [x2, y2] = stem[i + 1]
    const a = Math.atan2(y2 - y, x2 - x) - Math.PI / 2
    g.beginPath()
    g.moveTo(x + Math.cos(a + Math.PI / 2) * R * 0.03, y + Math.sin(a + Math.PI / 2) * R * 0.03)
    g.lineTo(x + Math.cos(a) * R * 0.1, y + Math.sin(a) * R * 0.1)
    g.lineTo(x - Math.cos(a + Math.PI / 2) * R * 0.03, y - Math.sin(a + Math.PI / 2) * R * 0.03)
    g.fillStyle = VINE
    g.fill()
  }
  const [lx, ly] = stem[7]
  pointedLeaf(g, lx, ly, R * 0.55, Math.PI * (0.6 + rand() * 0.2), LEAF_GREENS[v % 3], LEAF_RIB[v % 3], rand)
  /* the rose, smaller, nodding at the end of its stem */
  g.save()
  g.translate(hx, hy)
  g.rotate(0.35 + (rand() - 0.5) * 0.3)
  halfOpenRose(g, 0, 0, R * 0.62, rand, (v + 1) % 3)
  g.restore()
}

/* Draws all twelve rose pictures: kind × version. The order is fixed:
   index = kind × 3 + version (kinds in ROSE_TYPES order). */
export function drawRoses(): HTMLCanvasElement[] {
  const out: HTMLCanvasElement[] = []
  for (let kind = 0; kind < 4; kind++)
    for (let v = 0; v < ROSE_VARIANTS; v++) {
      const c = document.createElement('canvas')
      c.width = ROSE_SPRITE
      c.height = ROSE_SPRITE
      const g = c.getContext('2d')
      if (!g) {
        out.push(c)
        continue
      }
      const rand = makeRandom(4001 + kind * 97 + v * 13)
      const m = ROSE_SPRITE / 2
      if (kind === 0) bud(g, m, m, ROSE_R, rand, v)
      else if (kind === 1) halfOpenRose(g, m, m, ROSE_R, rand, v)
      else if (kind === 2) fullRose(g, m, m, ROSE_R, rand, v)
      else trailingRose(g, m, m, ROSE_R, rand, v)
      out.push(c)
    }
  return out
}

/* Leaves: long and pointed, three shapes (straight, curved like a sickle,
   finely toothed) in three greens. index = green × 3 + shape. The leaf's
   base is at the picture's left middle, its tip at the right. */
export function drawLeaves(): HTMLCanvasElement[] {
  const out: HTMLCanvasElement[] = []
  for (let shade = 0; shade < 3; shade++)
    for (let shape = 0; shape < LEAF_SHAPES; shape++) {
      const c = document.createElement('canvas')
      c.width = LEAF_W
      c.height = LEAF_H
      const g = c.getContext('2d')
      if (!g) {
        out.push(c)
        continue
      }
      const rand = makeRandom(7001 + shade * 31 + shape * 7)
      const L = LEAF_W - 4
      const W = LEAF_H * 0.36
      const tipY = shape === 1 ? -LEAF_H * 0.18 : 0
      g.translate(2, LEAF_H / 2)
      const pts: P[] = []
      /* upper edge base to tip, then lower edge tip to base */
      for (let i = 0; i <= 24; i++) {
        const u = i / 24
        const width = Math.sin(Math.PI * Math.pow(u, 0.8)) * W * (1 - u * 0.25)
        const teeth = shape === 2 && u > 0.15 && u < 0.92 && i % 2 ? W * 0.12 : 0
        pts.push([u * L, -width - teeth + tipY * u * u])
      }
      for (let i = 24; i >= 0; i--) {
        const u = i / 24
        const width = Math.sin(Math.PI * Math.pow(u, 0.8)) * W * 0.85 * (1 - u * 0.2)
        const teeth = shape === 2 && u > 0.15 && u < 0.92 && i % 2 ? W * 0.12 : 0
        pts.push([u * L, width + teeth + tipY * u * u])
      }
      fillPath(g, pts, LEAF_GREENS[shade])
      /* the midrib and a few veins */
      const rib: P[] = []
      for (let i = 0; i <= 10; i++) {
        const u = (i / 10) * 0.9
        rib.push([u * L, tipY * u * u])
      }
      pen(g, rib, 2.2, 0.7, LEAF_RIB[shade], rand)
      for (let k = 1; k <= 3; k++) {
        const u = 0.2 + k * 0.17
        const y0 = tipY * u * u
        const side = k % 2 ? -1 : 1
        pen(g, [[u * L, y0], [u * L + L * 0.08, y0 + side * W * 0.55]], 1.1, 0.5, LEAF_RIB[shade], rand)
      }
      out.push(c)
    }
  return out
}

/* Full-screen undergrowth is made from overlapping, pointed botanical
   leaves, NEVER circles. Each image is a hand-drawn spray of ivy/briar
   foliage. The staggered sprays overlap enough to cover the entire view
   while the detailed vines and rose blooms remain visible above them.
   Keeping the sprays as pre-rendered images avoids redrawing thousands
   of Bézier paths every animation frame. */
export const CANOPY_SIZE = 256
export const CANOPY_R = 120

export function drawCanopies(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = []
  const inks = ['#172a22', '#21372b', '#2b4434', '#282b29', '#203a2e', '#31292b']
  for (let variant = 0; variant < 6; variant++) {
    const canvas = document.createElement('canvas')
    canvas.width = CANOPY_SIZE
    canvas.height = CANOPY_SIZE
    const g = canvas.getContext('2d')
    if (!g) {
      variants.push(canvas)
      continue
    }
    const rand = makeRandom(9113 + variant * 73)
    g.translate(CANOPY_SIZE / 2, CANOPY_SIZE / 2)

    /* Outside first, inner leaves across their bases. Each spray is a
       lacy many-pointed botanical silhouette, not a circular paint daub. */
    for (const [ring, count] of [[0, 13], [1, 9]] as const) {
      const offset = rand() * Math.PI * 2
      for (let i = 0; i < count; i++) {
        const a = offset + (i * Math.PI * 2) / count + (rand() - 0.5) * 0.08
        const length = CANOPY_R * (ring === 0 ? 0.95 + rand() * 0.12 : 0.68 + rand() * 0.15)
        const broad = CANOPY_R * (ring === 0 ? 0.35 : 0.26)
        const bend = (rand() - 0.5) * broad * 0.36
        g.save()
        g.rotate(a)
        g.beginPath()
        g.moveTo(-CANOPY_R * 0.11, 0)
        g.bezierCurveTo(
          length * 0.22, -broad * 1.14,
          length * 0.56, -broad + bend,
          length, bend * 0.25,
        )
        g.bezierCurveTo(
          length * 0.62, broad * 0.98 + bend,
          length * 0.25, broad * 0.95,
          -CANOPY_R * 0.11, 0,
        )
        g.closePath()
        g.fillStyle = inks[(i + variant * 2 + ring * 3) % inks.length]
        g.fill()

        /* Faint antique-metal veins, closer to an engraved specimen than
           luminous green leaves. Only lines, no circular highlights. */
        if ((i + variant) % 3 !== 1) {
          g.strokeStyle = ring === 0 ? '#786449' : '#59705a'
          g.globalAlpha = ring === 0 ? 0.32 : 0.24
          g.lineCap = 'round'
          g.lineWidth = 0.75
          g.beginPath()
          g.moveTo(0, 0)
          g.quadraticCurveTo(length * 0.5, bend * 0.12, length * 0.89, bend * 0.21)
          g.stroke()
          for (const side of [-1, 1]) {
            g.beginPath()
            g.moveTo(length * 0.47, bend * 0.08)
            g.lineTo(length * 0.61, side * broad * 0.38)
            g.stroke()
          }
        }
        g.restore()
      }
    }
    variants.push(canvas)
  }
  return variants
}
