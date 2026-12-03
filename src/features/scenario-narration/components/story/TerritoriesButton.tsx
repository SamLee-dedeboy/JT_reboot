import { palette } from '@/theme'
import MapButton from './MapButton'

/** Switches the Tribal territories on the story map from the eco-cultural chapter, in their yellow. */
export default function TerritoriesButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <MapButton
      on={on}
      onToggle={onToggle}
      color={palette.accent.yellow}
      label="Show Tribal territories on the map"
    />
  )
}
