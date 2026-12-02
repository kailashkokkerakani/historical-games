import type { MiniGameProps } from './types'
import { playClickSound } from '../utils/soundEffects'
import HeritageAdventureEngine from './HeritageAdventureEngine'

export function MiniGameArena(props: MiniGameProps) {
  return (
    <div
      onClick={(e) => {
        const target = e.target as HTMLElement
        if (target.closest('button')) {
          playClickSound()
        }
      }}
    >
      <HeritageAdventureEngine
        key={`${props.realmId}-${props.orderIndex}`}
        {...props}
      />
    </div>
  )
}
