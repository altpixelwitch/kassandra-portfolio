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

export default function AwardsTable({ rows }: { rows: AwardRow[] }) {
  return (
    <table className="awards-table">
      <thead>
        <tr>
          <th scope="col">Year</th>
          <th scope="col">Festival</th>
          <th scope="col">Recognition</th>
          <th scope="col">Award</th>
          <th scope="col">Location</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={`${row.festival}-${index}`}>
            <td>{row.year || ''}</td>
            <th className="notranslate" scope="row" translate="no">
              {row.festival}
            </th>
            <td>{row.recognition || ''}</td>
            <td className="notranslate" translate="no">
              {row.award || ''}
            </td>
            <td>{row.location || ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
