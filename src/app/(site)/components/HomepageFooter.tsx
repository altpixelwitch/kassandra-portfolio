import Image from 'next/image'

/* The closing frame uses Emma's exact original oval KS XIII illustration from
   the opening screen. Never substitute the typographic Kassandra name/mark. */
export default function HomepageFooter() {
  return (
    <footer className="cinematic-footer" aria-label="Kassandra Stanley Shostle closing emblem">
      <Image
        alt="KS XIII: Kassandra Stanley Shostle's original oval emblem"
        className="cinematic-footer__logo cinematic-footer__crest"
        src="/images/ks-xiii-logo-1400.png"
        width={1400}
        height={1400}
        unoptimized
        draggable={false}
      />
    </footer>
  )
}
