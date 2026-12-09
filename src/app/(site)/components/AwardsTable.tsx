/* Festivals & Awards as a table (Emma's request): the homepage shows the top
   five, the Festivals & Awards page shows them all. Rows come from the
   dashboard's Festivals & Awards list. Until anything is published there,
   both show SAMPLE_AWARDS: the two awards Kass names in her own biography,
   nothing added, so Emma can show Kass the table. A published award
   replaces them. Plain markup, no hooks: used by both a server page and the
   homepage's client component. */

export type AwardRow = {
  award?: string | null
  festival: string
  location?: string | null
  recognition?: string | null
  year?: string | null
}

export const SAMPLE_AWARDS: AwardRow[] = [
  {
    festival: 'Barcelona Planet Film Festival',
    recognition: 'Winner',
    award: 'DALI Best Woman Filmmaker Award',
  },
  {
    festival: 'Independent Shorts Awards',
    recognition: 'Winner',
    award: 'Best Experimental Short Award',
    location: 'Los Angeles',
  },
]

const RECOGNITION: Record<string, string> = {
  'official-selection': 'Official Selection',
  nominee: 'Nominee',
  winner: 'Winner',
  'honourable-mention': 'Honourable Mention',
}

// one row from a published award in the dashboard
export function toAwardRow(award: {
  awardName?: string | null
  customRecognition?: string | null
  festivalName: string
  location?: string | null
  recognition?: string | null
  year?: string | null
}): AwardRow {
  return {
    award: award.awardName,
    festival: award.festivalName,
    location: award.location,
    recognition:
      award.customRecognition || (award.recognition ? RECOGNITION[award.recognition] : null),
    year: award.year,
  }
}

const COLUMNS = [
  { key: 'year', label: 'Year' },
  { key: 'festival', label: 'Festival' },
  { key: 'recognition', label: 'Recognition' },
  { key: 'award', label: 'Award' },
  { key: 'location', label: 'Location' },
] as const

// festival names are proper names and stay as written; award names are
// translated (Emma, 9 Dec: she wants every visible word in the visitor's language)
const KEEP = new Set(['festival'])

export default function AwardsTable({ rows }: { rows: AwardRow[] }) {
  // a column nobody has filled in yet is left out, so the table stays balanced
  const columns = COLUMNS.filter((column) => rows.some((row) => row[column.key]))
  return (
    <table className="awards-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope="col">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={`${row.festival}-${index}`}>
            {columns.map((column) => {
              const value = row[column.key] || ''
              const keep = KEEP.has(column.key)
              const props = keep ? { className: `notranslate awards-table__${column.key}`, translate: 'no' as const } : { className: `awards-table__${column.key}` }
              return column.key === 'festival' ? (
                <th key={column.key} scope="row" {...props}>
                  {value}
                </th>
              ) : (
                <td key={column.key} {...props}>
                  {value}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
