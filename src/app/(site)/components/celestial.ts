/* ------------------------------------------------------------------
   Where the sun, moon, stars and Sagittarius constellation are in Emma's
   KS XIII logo, measured from the file itself (public/images/
   ks-xiii-logo.png, 4000 × 4000), in that file's own pixels.

   How they were measured: each symbol is a separate shape in the drawing,
   so each one was picked out as its own group of pixels. A four-pointed
   star's centre is its thickest point and its size is its furthest tip.
   The sun is its disc plus its fifteen separate rays. The moon's outer
   edge fits a circle to within 2.3 pixels, and the crescent runs from
   52.3° to 289.2° round it. The constellation's stars are where its lines
   thicken into bursts, and each line was kept only if the straight path
   between two stars is drawn all the way along.

   ks-xiii-celestial-mask.png holds exactly these symbols' pixels (with
   their own soft edges) and nothing else, so light drawn through it can
   only ever land on these symbols. If the logo file is ever replaced,
   measure again and rebuild the mask.
   ------------------------------------------------------------------ */

export const FILE_SIZE = 4000

/* The nine four-pointed stars: centre and the reach of their longest point */
export const STARS = [
  { x: 2649, y: 1254, r: 107 },
  { x: 2911, y: 1486, r: 134 },
  { x: 2871, y: 1802, r: 79 },
  { x: 1395, y: 2417, r: 67 },
  { x: 1068, y: 2454, r: 117 },
  { x: 1526, y: 2771, r: 127 },
  { x: 2498, y: 2868, r: 70 },
  { x: 2825, y: 2886, r: 64 },
  { x: 2466, y: 3449, r: 86 },
]

/* The sun: its disc, and how far its rays reach */
export const SUN = { x: 2000.2, y: 386.2, disc: 68, rays: 134 }

/* The moon: a circle that fits its outer edge, and the angles (0° = right,
   90° = down) of its two horns, so a glimmer can run along that edge */
export const MOON = { x: 2016.8, y: 3631.2, r: 83.1, from: 52.3, to: 289.2 }

/* The constellation: its points, which are stars, and the lines between them */
export const CONSTELLATION_POINTS: [number, number][] = [
  [2544.9, 1495.3], // star
  [2347.6, 1545.6], // star
  [2370.1, 1560.1], // star
  [2613.5, 1562.7], // star
  [2393.4, 1563.4], // star
  [2514.2, 1571.3], // star
  [2415.3, 1573.0], // star
  [2481.9, 1605.7], // star
  [2583.3, 1605.7], // star
  [2544.5, 1611.9], // star
  [2452.2, 1611.5], // star
  [2431.3, 1637.2], // star
  [2454.0, 1650.5], // star
  [2560.4, 1666.5], // star
  [2585.5, 1690.0], // star
  [2316.3, 1705.2], // star
  [2356.2, 1763.7], // star
  [2373.3, 1788.1], // star
  [2459.9, 1794.1], // star
  [2414.0, 1837.8], // star
  [2488.1, 1834.6], // star
  [2360.0, 1641.0], // bend in the line (no star)
]
export const CONSTELLATION_IS_STAR = [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, false]
export const CONSTELLATION_LINES: [number, number][] = [[0, 5], [1, 2], [2, 4], [3, 8], [4, 6], [5, 7], [5, 9], [6, 11], [7, 10], [7, 12], [8, 9], [9, 13], [11, 12], [11, 21], [13, 14], [15, 16], [15, 21], [16, 17], [17, 19], [18, 19], [19, 20]]
