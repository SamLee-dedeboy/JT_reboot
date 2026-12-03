import { navigation } from '@/theme'

/**
 * The story page's columns on large screens: narrative and map, with the section rail first
 * from xl up. From lg to xl the sections sit in a bar under the scenario tabs instead, so the
 * narrative keeps the rail's width.
 */
export const storyGridColumns = {
  xs: '1fr',
  lg: 'minmax(0, 1fr) minmax(320px, .9fr)',
  xl: `${navigation.railColumn} minmax(0, 1fr) minmax(320px, .9fr)`,
} as const

/** The narrative's place in that grid, for content that spans the narrative and map. */
export const storyContentColumns = { lg: '1 / 3', xl: '2 / 4' } as const
