/* Emma's KS XIII logo as a small mark beside or under Kass's name, in place
   of the old serpent on the pole. It is the same file as the opening screen
   (only scaled down), shown with a plain <img> so it is never re-encoded.

   The file is a 4000 × 4000 square with the oval drawing in the middle and
   empty space either side. The mark's box is the oval alone (measured from
   the file: x 743 to 3256, y 88 to 3898), and the image is positioned inside
   it so the oval fills the box exactly. That way each place only sets the
   mark's height, and the name sits against the drawing, not the empty space.
   The numbers live in styles.css (.ks-mark__img). The celestial light sits
   over the image in exactly the same box. */
import CelestialLight from './CelestialLight'

const FILE = 4000

const SRC = '/images/ks-xiii-logo-700.png'
const SRC_SET = [
  '/images/ks-xiii-logo-700.png 700w',
  '/images/ks-xiii-logo-1400.png 1400w',
  '/images/ks-xiii-logo-2000.png 2000w',
].join(', ')

export default function KsXiiiMark({ className = '' }: { className?: string }) {
  return (
    <span className={`ks-mark ${className}`.trim()} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="ks-mark__img"
        src={SRC}
        srcSet={SRC_SET}
        /* the whole square is drawn about 1.6 times the width of the oval;
           the largest mark (the closing name) is about 150px wide */
        sizes="260px"
        width={FILE}
        height={FILE}
        alt=""
        decoding="async"
        draggable={false}
      />
      <CelestialLight className="ks-mark__light" />
    </span>
  )
}
