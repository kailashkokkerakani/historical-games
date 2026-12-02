import type { Language } from '../types'

export interface MiniGameResult {
  score: number
  notes: string
}

export interface MiniGameProps {
  questId: number
  realmId: number
  orderIndex: number
  lang: Language
  onComplete: (result: MiniGameResult) => void
}
