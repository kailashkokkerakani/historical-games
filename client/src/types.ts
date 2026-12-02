// API types matching FastAPI schemas

export type Language = 'en' | 'te' | 'hi'

export interface Translation {
  name?: string
  description?: string
  theme?: string
  region?: string
  title?: string
  objectives?: string
  lore?: string
  power_attribute?: string
  origin_region?: string
  era?: string
  material?: string
}

export interface Translations {
  en?: Translation
  te?: Translation
  hi?: Translation
}

export interface Artifact {
  id: number
  name: string
  description: string
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary'
  power_attribute: string | null
  icon_url: string | null
  lore: string | null
  origin_region: string | null
  era: string | null
  material: string | null
  realm_id: number | null
  translations: Translations | null
  created_at: string
}

export interface Quest {
  id: number
  realm_id: number
  title: string
  description: string
  objectives: string | null
  xp_reward: number
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Legendary'
  order_index: number
  artifact_id: number | null
  translations: Translations | null
  created_at: string
  reward_artifact: Artifact | null
}

export interface Realm {
  id: number
  name: string
  slug: string
  description: string
  theme: string
  difficulty_tier: 'Novice' | 'Intermediate' | 'Advanced' | 'Master'
  order_index: number
  is_active: boolean
  banner_url: string | null
  region: string | null
  era: string | null
  map_x: number | null
  map_y: number | null
  translations: Translations | null
  created_at: string
  quests: Quest[]
}

export interface RealmSummary extends Omit<Realm, 'quests'> {
  quest_count: number
}

export interface Explorer {
  id: number
  name: string
  email: string
  title: string
  avatar_url: string | null
  level: number
  xp: number
  smriti_shards: number
  bio: string | null
  home_state: string | null
  created_at: string
  updated_at: string
}

export interface ExplorerProgress {
  id: number
  explorer_id: number
  quest_id: number
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  score: number
  completed_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  quest: Quest | null
}

export interface ExplorerDetail extends Explorer {
  progress: ExplorerProgress[]
}

export interface LeaderboardEntry {
  rank: number
  id: number
  name: string
  email: string
  title: string
  avatar_url: string | null
  home_state: string | null
  level: number
  xp: number
  smriti_shards: number
  total_xp?: number   // alias — backend sends 'xp'
  quests_completed: number
  quests_in_progress: number
  artifacts_unlocked: number
  total_score: number
}

export interface ExplorerSummary {
  explorer: {
    id: number
    name: string
    email: string
    title: string
    level: number
    xp: number
    smriti_shards: number
    avatar_url: string | null
    bio: string | null
    home_state: string | null
  }
  statistics: {
    quests_completed: number
    quests_in_progress: number
    total_quests_tracked: number
    total_score_accumulated: number
    artifacts_unlocked_count: number
  }
  unlocked_artifacts: Artifact[]
  // Convenience flat accessors (populated by DashboardPage from nested fields)
  total_xp?: number
  quests_completed?: number
  quests_in_progress?: number
  artifacts_unlocked_count?: number
  total_score_accumulated?: number
  artifacts_unlocked?: Artifact[]
  progress?: ProgressEntry[]
}

export interface ProgressEntry {
  id: number
  quest_id: number
  status: string
  score: number
  quest_title?: string
  realm_name?: string
}

export interface HealthCheck {
  status: string
  database: string
  active_url: string
  table_counts: Record<string, number>
}

export interface QuestCompletePayload {
  explorer_id: number
  score: number
  notes?: string
}

export interface QuestCompleteResponse {
  quest_id: number
  explorer_id: number
  progress_id: number
  status: string
  score: number
  already_completed: boolean
  xp_earned: number
  smriti_shards_earned: number
  total_xp: number
  total_smriti_shards: number
  new_level: number
  leveled_up: boolean
  unlocked_artifact: Artifact | null
}
