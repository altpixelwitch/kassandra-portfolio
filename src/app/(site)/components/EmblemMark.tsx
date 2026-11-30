/* Emma's emblem beside or under Kass's name: the figure wrapped by the
   serpent, with the sun, moon, stars and Sagittarius constellation, but no
   KS lettering and no oval (the KS XIII logo is kept for the opening
   screen). It replaced the KS XIII mark here at Emma's request. The file is
   her Procreate export, recoloured only to the site's off-white #b5aa99 at
   her request; its transparency and every line are untouched. It is shown
   with a plain <img> so it is never re-encoded.

   The file is a 4000 × 4000 square with the drawing in the middle. The
   mark's box is the drawing alone (measured from the file: x 957 to 3068,
   y 205 to 3898), and the image is positioned inside it (styles.css,
   .emblem-mark__img) so the drawing fills the box exactly. Each place only
   sets the mark's height. The celestial light sits over the image in
   exactly the same box; the drawing's sun, moon, stars and constellation
   are at the same positions as in the KS XIII file, so the measurements in
   celestial.ts apply, with this file's own mask. */
import CelestialLight from './CelestialLight'

const FILE = 4000
const SRC = '/images/kassandra-emblem-700.png'
const SRC_SET = [
  '/images/kassandra-emblem-700.png 700w',
  '/images/kassandra-emblem-1400.png 1400w',
  '/images/kassandra-emblem.png 4000w',
].join(', ')
const MASK = '/images/kassandra-emblem-celestial-mask.png'

export default function EmblemMark({ className = '' }: { className?: string }) {
  return (
    <span className={`emblem-mark ${className}`.trim()} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="emblem-mark__img"
        src={SRC}
        srcSet={SRC_SET}
        /* the whole square is drawn nearly twice the width of the drawing;
           the largest mark (the closing name) is about 130px wide */
        sizes="260px"
        width={FILE}
        height={FILE}
        alt=""
        decoding="async"
        draggable={false}
      />
      <CelestialLight className="emblem-mark__light" mask={MASK} />
    </span>
  )
}
