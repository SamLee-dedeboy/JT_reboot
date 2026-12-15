/**
 * What an adaptation chapter does in the shared reading order: key benefits first, then
 * motivation and design approach, then any supporting strategy or eco-cultural chapter.
 */
export type ChapterRole = 'keyBenefits' | 'motivation' | 'design' | 'supporting' | 'ecocultural'

export interface StoryPhoto {
  /** Path under public/, e.g. /images/... */
  image: string
  alt: string
  /** Who took the photo, e.g. "Name / California Department of Water Resources". */
  credit?: string
}

export interface ScenarioChapter {
  title: string
  navigationLabel?: string
  /** A short figure shown in a chip beside the title, e.g. the size of an outflow change. */
  chip?: string
  /** Set on adaptation chapters; orders them and names their rail entry and anchor. */
  role?: ChapterRole
  /** A photo the title is set over, as a banner at the top of the chapter. */
  banner?: StoryPhoto
  paragraphs: string[]
  /** A diagram shown after the opening paragraphs. */
  figure?: 'landElevation'
  highlights?: Array<{
    title: string
    summary: string
    paragraphs: string[]
    mapHabitatType?: 'soil' | 'transitional' | 'tidal' | 'riparian'
    exploreHabitat?: 'forest' | 'meadow' | 'floodplain'
    mapSelectionKey?: string
    /** A photo of the habitat or landscape, shown beside or above its text. */
    photo?: StoryPhoto
  }>
  /** Selection keys of map features to name in a plain key, for a chapter without highlights. */
  mapKey?: string[]
  endingParagraphs?: string[]
  subsections?: Array<{
    id?: string
    title: string
    /** A photo the title is set over, as a banner at the top of the subsection. */
    banner?: StoryPhoto
    paragraphs: string[]
    orderedItems?: string[]
    /** A map layer this subsection can switch on, shown as a button after its text. */
    mapToggle?: 'territories'
  }>
  /** Shows the highlights as places, each opening on a full-width photo, instead of rows. */
  highlightsLayout?: 'locationCards'
  highlightsAction?: {
    label: string
    href: string
  }
  primaryAction?: {
    label: string
    href: string
  }
  /** Secondary links at the end of a chapter, e.g. to related scenarios. */
  relatedLinks?: Array<{
    label: string
    href: string
  }>
}

export interface ScenarioContent {
  slug: string
  number: string
  title: string
  image: string
  summary: string
  /** One short sentence on what the scenario does, for cards; falls back to `summary`. */
  shortSummary?: string
  story: ScenarioChapter[]
  mapFeatures: string[]
  comparisonNote?: string
  /** Closing guidance shown after the scenario's full narrative. */
  closingParagraph?: string
}
