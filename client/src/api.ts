import axios from 'axios'
import type {
  Realm, RealmSummary, Quest, Artifact,
  Explorer, ExplorerDetail, ExplorerProgress,
  LeaderboardEntry, ExplorerSummary, HealthCheck,
  QuestCompletePayload, QuestCompleteResponse
} from './types'

const api = axios.create({ baseURL: '/api', timeout: 10000 })

// Realms
export const fetchRealms       = () => api.get<Realm[]>('/realms').then(r => r.data)
export const fetchRealmsSummary= () => api.get<RealmSummary[]>('/realms/summary').then(r => r.data)
export const fetchRealm        = (id: number) => api.get<Realm>(`/realms/${id}`).then(r => r.data)

// Quests
export const fetchQuests       = (params?: { realm_id?: number; difficulty?: string }) =>
  api.get<Quest[]>('/quests', { params }).then(r => r.data)
export const fetchQuest        = (id: number) => api.get<Quest>(`/quests/${id}`).then(r => r.data)
export const completeQuest     = (questId: number, data: QuestCompletePayload) =>
  api.post<QuestCompleteResponse>(`/quests/${questId}/complete`, data).then(r => r.data)

// Artifacts
export const fetchArtifacts    = (params?: { rarity?: string; realm_id?: number }) =>
  api.get<Artifact[]>('/artifacts', { params }).then(r => r.data)
export const fetchArtifact     = (id: number) => api.get<Artifact>(`/artifacts/${id}`).then(r => r.data)

// Explorers
export const fetchExplorers    = (params?: { search?: string; skip?: number; limit?: number }) =>
  api.get<Explorer[]>('/explorers', { params }).then(r => r.data)
export const fetchExplorer     = (id: number) => api.get<ExplorerDetail>(`/explorers/${id}`).then(r => r.data)
export const fetchExplorerSummary = (id: number) => api.get<ExplorerSummary>(`/explorers/${id}/summary`).then(r => r.data)
export const fetchLeaderboard  = () => api.get<LeaderboardEntry[]>('/explorers/leaderboard').then(r => r.data)
export const loginParticipant  = (data: { email: string; name?: string; home_state?: string; title?: string }) =>
  api.post<{ explorer: Explorer; is_new: boolean }>('/explorers/login', data).then(r => r.data)

// Admin
export interface AdminParticipantQuest {
  quest_id: number
  quest_title: string
  status: string
  score: number
  notes: string | null
  completed_at: string | null
}

export interface AdminParticipant {
  id: number
  name: string
  email: string
  home_state: string | null
  title: string
  level: number
  xp: number
  smriti_shards: number
  created_at: string | null
  quests_completed: number
  quests_in_progress: number
  total_score: number
  quest_history: AdminParticipantQuest[]
}

export interface AdminParticipantsResponse {
  summary: {
    total_participants: number
    total_xp: number
    total_smriti_shards: number
    total_quests_completed: number
  }
  participants: AdminParticipant[]
}

export const verifyAdminPasscode = (passcode: string) =>
  api.post<{ ok: boolean }>('/explorers/admin/verify', { passcode }).then(r => r.data)

export const fetchAdminParticipants = (adminKey: string) =>
  api.get<AdminParticipantsResponse>('/explorers/admin/participants', {
    headers: { 'X-Admin-Key': adminKey },
  }).then(r => r.data)

export const deleteExplorerRecord = (id: number) =>
  api.delete(`/explorers/${id}`)

// Progress
export const fetchProgress     = (params?: { explorer_id?: number; status?: string }) =>
  api.get<ExplorerProgress[]>('/progress', { params }).then(r => r.data)
export const patchProgress     = (id: number, data: { status?: string; score?: number; notes?: string }) =>
  api.patch<ExplorerProgress>(`/progress/${id}`, data).then(r => r.data)
export const createProgress    = (data: { explorer_id: number; quest_id: number; status?: string }) =>
  api.post<ExplorerProgress>('/progress', data).then(r => r.data)

// Health
export const fetchHealth       = () => api.get<HealthCheck>('/health').then(r => r.data)

export default api
