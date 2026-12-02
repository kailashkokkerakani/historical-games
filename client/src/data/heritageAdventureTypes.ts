export interface AdventureTheme {
  accentBg: string
  pathBg: string
  wallEmoji: string
  wallBg: string
  hazardEmoji: string
  hazardName: string
  hazardBg: string
  heroEmoji: string
  gateEmoji: string
}

export interface RelicDiscovery {
  icon: string
  name: string
  fact: string
}

export interface GuardianChallenge {
  guardianName: string
  guardianIcon: string
  dialogue: string
  question: string
  choices: string[]
  correctIndex: number
  explanation: string
}

export interface LevelKnowledgeScroll {
  headline: string
  eraTag: string
  summary: string
  highlights: string[]
}

export interface ExplorationLevel {
  kind: 'explore'
  levelNumber: 1 | 3
  title: string
  subtitle: string
  mapRows: string[]
  relics: [RelicDiscovery, RelicDiscovery, RelicDiscovery]
  guardian: GuardianChallenge
  knowledgeScroll: LevelKnowledgeScroll
}

export interface SequenceStep {
  id: string
  icon: string
  label: string
  detail: string
}

export interface SequenceLevel {
  kind: 'sequence'
  levelNumber: 2
  title: string
  subtitle: string
  prompt: string
  /** Steps listed in the TRUE historical / cultural order */
  orderedSteps: [SequenceStep, SequenceStep, SequenceStep, SequenceStep]
  guardian: GuardianChallenge
  knowledgeScroll: LevelKnowledgeScroll
}

export type AdventureLevel = ExplorationLevel | SequenceLevel

export interface HeritageAdventureConfig {
  key: string
  realmId: number
  orderIndex: number
  title: string
  tagline: string
  eraAndLocation: string
  heroRole: string
  theme: AdventureTheme
  levels: [ExplorationLevel, SequenceLevel, ExplorationLevel]
}

// Verified 100%-reachable exploration maps
export const MAP_L1_A = [
  'S.1#...',
  '.#..~#.',
  '...#.2.',
  '~#...#.',
  '.3.#..G',
]

export const MAP_L1_B = [
  'S..#1..',
  '#~...#.',
  '.2.#...',
  '.#..~#3',
  '...#..G',
]

export const MAP_L3_A = [
  'S.#.1.~.',
  '....#...',
  '#~.#..#2',
  '.3...#..',
  '.#.~...G',
]

export const MAP_L3_B = [
  'S..#..1.',
  '.#...#..',
  '.2.#...#',
  '~#..~#.3',
  '...#...G',
]
