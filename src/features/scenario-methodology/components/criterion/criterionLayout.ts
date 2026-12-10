// The rail and the layout every section of a criterion page shares.
import { jtSpacing } from '@/theme'
import { type CriterionStory } from '@/content/criteria'

/** Sections listed in the page rail; ids match the section elements below. `barLabel` is the
 * name in the lg section bar, where the full questions would not fit. */
export const pageSections: { id: string; label: string; barLabel: string }[] = [
  { id: 'what', label: 'What is this criterion?', barLabel: 'What it is' },
  { id: 'why', label: 'Why does it matter?', barLabel: 'Why it matters' },
  { id: 'regions', label: 'Which regions does it cover?', barLabel: 'Regions' },
  { id: 'components', label: 'What are its components?', barLabel: 'Components' },
  { id: 'construction', label: 'How was it constructed?', barLabel: 'Construction' },
  { id: 'references', label: 'References', barLabel: 'References' },
]

/** Clears the sticky navbar and team tabs when a section is scrolled to. */
export const sectionSx = { scrollMarginTop: 150 } as const

/** Standalone prose, at the same measure as the evaluation overview's intro. */
export const methodologyTextColumnSx = { maxWidth: '100ch' } as const

/** The Why and Regions sections share one grid: text on the left, its visual on the right. */
export const criterionSplitSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
  columnGap: jtSpacing.section.md,
  rowGap: jtSpacing.gap.lg,
  alignItems: 'start',
} as const

export interface SectionProps {
  story: CriterionStory
  accent: string
}
