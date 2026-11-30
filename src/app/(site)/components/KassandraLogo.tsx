import type { ComponentPropsWithoutRef, ElementType } from 'react'

/* The one KASSANDRA / STANLEY SHOSTLE logo used across the site, matching the
   approved homepage version: "Kassandra" in licensed Candelabra with the
   surname centred beneath it in oxblood capitals. The emblem is not shown beside it
   anywhere (her request, 30 November). Its
   proportions are fixed in styles.css (.kass-logo); each place only sets the
   overall size, so it scales as a whole. */
type LogoProps<T extends ElementType> = {
  as?: T
  className?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>

export default function KassandraLogo<T extends ElementType = 'span'>({
  as,
  className = '',
  ...rest
}: LogoProps<T>) {
  const Tag = (as ?? 'span') as ElementType
  return (
    <Tag className={`kass-logo notranslate ${className}`.trim()} translate="no" {...rest}>
      <span className="kass-logo__first">Kassandra</span>
      <span className="kass-logo__last">Stanley Shostle</span>
    </Tag>
  )
}
