import { create } from 'zustand'
import type { Language } from './types'

// --- Language Store (English only) ---
interface LangState {
  lang: Language
  setLang: (lang: Language) => void
}
export const useLangStore = create<LangState>(() => ({
  lang: 'en',
  setLang: () => {},
}))

// --- Active Explorer Store (persisted participant login) ---
const STORAGE_KEY = 'heritageplay_explorer_id'

function getInitialExplorerId(): number {
  if (typeof window === 'undefined') return 1
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved !== null) {
    const parsed = Number(saved)
    if (!Number.isNaN(parsed) && parsed >= 0) return parsed
  }
  return 1
}

interface ExplorerState {
  activeExplorerId: number
  setActiveExplorer: (id: number) => void
  setActiveExplorerId: (id: number) => void
  logoutExplorer: () => void
}
export const useExplorerStore = create<ExplorerState>(set => ({
  activeExplorerId: getInitialExplorerId(),
  setActiveExplorer: id => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, String(id))
    }
    set({ activeExplorerId: id })
  },
  setActiveExplorerId: id => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, String(id))
    }
    set({ activeExplorerId: id })
  },
  logoutExplorer: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, '0')
    }
    set({ activeExplorerId: 0 })
  },
}))

// --- UI Store ---
interface UIState {
  sidebarOpen: boolean
  toggleSidebar: () => void
}
export const useUIStore = create<UIState>(set => ({
  sidebarOpen: true,
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
}))
