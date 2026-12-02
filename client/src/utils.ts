// Shared helper utilities

import type { Language, Translations, Translation } from './types'

/** Pull the translated string field from a translations object, falling back to English. */
export function t(translations: Translations | null | undefined, lang: Language, field: keyof Translation, fallback = ''): string {
  if (!translations) return fallback
  const tr = translations[lang]
  if (tr && tr[field]) return tr[field] as string
  const en = translations['en']
  if (en && en[field]) return en[field] as string
  return fallback
}

/** XP needed per level (simple formula) */
export function xpForLevel(level: number) { return level * 500 }

/** Format big numbers */
export function fmtXP(xp: number) {
  if (xp >= 1000) return `${(xp/1000).toFixed(1)}k`
  return xp.toString()
}

/** Rarity CSS class — handles both lowercase and Title-case */
export function rarityClass(rarity: string) {
  const map: Record<string, string> = {
    common: 'rarity-common',    Common: 'rarity-common',
    rare: 'rarity-rare',        Rare: 'rarity-rare',
    epic: 'rarity-epic',        Epic: 'rarity-epic',
    legendary: 'rarity-legendary', Legendary: 'rarity-legendary',
  }
  return map[rarity] ?? 'rarity-common'
}

/** Difficulty CSS class — handles both lowercase and Title-case */
export function diffClass(diff: string) {
  const map: Record<string, string> = {
    easy: 'diff-easy',    Easy: 'diff-easy',
    medium: 'diff-medium', Medium: 'diff-medium',
    hard: 'diff-hard',    Hard: 'diff-hard',
    legendary: 'diff-legendary', Legendary: 'diff-legendary',
  }
  return map[diff] ?? 'diff-medium'
}

/** Realm colour palette index */
export const REALM_COLORS = [
  { bg: 'from-orange-900/80 to-amber-900/80', accent: '#f97316', pin: '#fb923c' },      // Deccan
  { bg: 'from-yellow-900/80 to-amber-800/80', accent: '#d97706', pin: '#fbbf24' },      // Chola
  { bg: 'from-blue-900/80 to-indigo-900/80',  accent: '#3b82f6', pin: '#60a5fa' },      // Rajputana
  { bg: 'from-purple-900/80 to-violet-900/80',accent: '#8b5cf6', pin: '#a78bfa' },      // Magadha
  { bg: 'from-teal-900/80 to-cyan-900/80',    accent: '#14b8a6', pin: '#2dd4bf' },      // Kalinga
  { bg: 'from-green-900/80 to-emerald-900/80',accent: '#22c55e', pin: '#4ade80' },      // Brahmaputra
]

/** Level / tier badge colour — accepts XP number or tier string */
export function tierColor(xpOrTier: number | string): string {
  if (typeof xpOrTier === 'number') {
    const lv = Math.floor(xpOrTier / 500) + 1
    if (lv >= 7) return 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-red-800 bg-red-100 border-red-300'
    if (lv >= 5) return 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-orange-800 bg-orange-100 border-orange-300'
    if (lv >= 3) return 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-amber-800 bg-amber-100 border-amber-300'
    return 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-emerald-800 bg-emerald-100 border-emerald-300'
  }
  const map: Record<string, string> = {
    Novice: 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-emerald-800 bg-emerald-100 border-emerald-300',
    Intermediate: 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-amber-800 bg-amber-100 border-amber-300',
    Advanced: 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-orange-800 bg-orange-100 border-orange-300',
    Master: 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-red-800 bg-red-100 border-red-300',
  }
  return map[xpOrTier] ?? 'px-2.5 py-0.5 rounded-full text-xs font-bold border text-slate-700 bg-slate-100 border-slate-300'
}

/** Avatar placeholder (initials-based SVG url) */
export function avatarUrl(name: string, color = '#f97316') {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='${color}22'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='28' font-family='serif' fill='${color}'>${initials}</text></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}
