import { ADVENTURES_PART_1 } from './adventuresPart1'
import { ADVENTURES_PART_2 } from './adventuresPart2'
import type { HeritageAdventureConfig } from './heritageAdventureTypes'

export * from './heritageAdventureTypes'

export const HERITAGE_ADVENTURES: Record<string, HeritageAdventureConfig> = {
  ...ADVENTURES_PART_1,
  ...ADVENTURES_PART_2,
}

export function getHeritageAdventure(realmId: number, orderIndex: number): HeritageAdventureConfig {
  return (
    HERITAGE_ADVENTURES[`${realmId}-${orderIndex}`] ??
    HERITAGE_ADVENTURES[`${realmId}-1`] ??
    HERITAGE_ADVENTURES['1-1']
  )
}
