import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Gem,
  MapPin,
  Clock,
  Layers,
  Zap,
  Landmark,
  BookOpen,
  FlaskConical,
  Video,
  ExternalLink,
  Gamepad2,
  Play,
  HelpCircle,
  Trophy,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react'
import { fetchArtifact, fetchRealms, completeQuest } from '../api'
import { useExplorerStore } from '../store'
import { t, rarityClass, diffClass } from '../utils'
import { REALM_GUIDES } from '../data/realmGuides'
import { ARTIFACT_CONTEXTS } from '../data/artifactContexts'
import { getArtifactImage } from '../data/artifactImages'
import { MiniGameArena } from '../games/GameRegistry'
import type { Artifact, Realm, Quest, QuestCompleteResponse } from '../types'
import type { MiniGameResult } from '../games/types'

const RARITY_ICONS: Record<string, string> = {
  legendary: '🌟',
  epic: '💜',
  rare: '💎',
  common: '🪨',
}

const RARITY_COLORS: Record<string, { hero: string; icon: string; border: string; bg: string }> = {
  legendary: { hero: 'from-amber-50 via-parchment to-parchment', icon: 'text-amber-500', border: 'border-amber-400/50', bg: 'bg-amber-50' },
  epic:      { hero: 'from-purple-50 via-parchment to-parchment', icon: 'text-purple-500', border: 'border-purple-400/50', bg: 'bg-purple-50' },
  rare:      { hero: 'from-blue-50 via-parchment to-parchment', icon: 'text-blue-500', border: 'border-blue-400/50', bg: 'bg-blue-50' },
  common:    { hero: 'from-sandstone via-parchment to-parchment', icon: 'text-stone-400', border: 'border-stone-300/50', bg: 'bg-sandstone' },
}

const STUDIED_STORAGE_KEY = 'heritageplay_studied_artifacts'

function loadStudiedIds(): number[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STUDIED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is number => typeof x === 'number') : []
  } catch {
    return []
  }
}

export default function ArtifactDetail() {
  const { id } = useParams<{ id: string }>()
  const { activeExplorerId } = useExplorerStore()
  const queryClient = useQueryClient()
  const [activeQuest, setActiveQuest] = useState<Quest | null>(null)
  const [gameReward, setGameReward] = useState<QuestCompleteResponse | null>(null)
  const [studiedIds, setStudiedIds] = useState<number[]>(() => loadStudiedIds())
  const [watchedVideos, setWatchedVideos] = useState<string[]>([])

  const markContextStudied = (artifactId: number) => {
    setStudiedIds((prev) => {
      if (prev.includes(artifactId)) return prev
      const next = [...prev, artifactId]
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STUDIED_STORAGE_KEY, JSON.stringify(next))
      }
      return next
    })
  }

  const handleVideoClick = (videoTitle: string) => {
    setWatchedVideos((prev) => (prev.includes(videoTitle) ? prev : [...prev, videoTitle]))
  }

  const { data: artifact, isLoading, isError } = useQuery<Artifact>({
    queryKey: ['artifact', id],
    queryFn: () => fetchArtifact(Number(id)),
    enabled: !!id,
  })
  const { data: realms = [] } = useQuery<Realm[]>({
    queryKey: ['realms'],
    queryFn: fetchRealms,
  })

  const completeMutation = useMutation({
    mutationFn: ({ questId, res }: { questId: number; res: MiniGameResult }) =>
      completeQuest(questId, {
        explorer_id: activeExplorerId || 1,
        score: res.score,
        notes: res.notes,
      }),
    onSuccess: (data) => {
      setGameReward(data)
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['admin-participants'] })
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-royal-indigo/60 font-display">Loading artifact...</p>
        </div>
      </div>
    )
  }

  if (isError || !artifact) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center text-royal-indigo/60">
        <Gem className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-xl font-display">Artifact not found</p>
        <Link to="/museum" className="mt-4 text-gold-600 hover:underline">← Return to Artifact Vault</Link>
      </div>
    )
  }

  const realm = realms.find((r) => r.id === artifact.realm_id)
  const realmName = realm ? t(realm.translations, 'en', 'name', realm.name) : `Realm ${artifact.realm_id}`

  const name = t(artifact.translations, 'en', 'name', artifact.name)
  const description = t(artifact.translations, 'en', 'description', artifact.description ?? '')
  const lore = t(artifact.translations, 'en', 'lore', artifact.lore ?? '')
  const power = t(artifact.translations, 'en', 'power_attribute', artifact.power_attribute ?? '')
  const origin = t(artifact.translations, 'en', 'origin_region', artifact.origin_region ?? '')
  const era = t(artifact.translations, 'en', 'era', artifact.era ?? '')
  const material = t(artifact.translations, 'en', 'material', artifact.material ?? '')

  const rarityKey = artifact.rarity.toLowerCase()
  const pal = RARITY_COLORS[rarityKey] ?? RARITY_COLORS.common
  const guide = artifact.realm_id ? REALM_GUIDES[artifact.realm_id] : undefined
  const artifactCtx = artifact.icon_url ? ARTIFACT_CONTEXTS[artifact.icon_url] : undefined
  const artifactImg = getArtifactImage(artifact.icon_url)

  const realmQuests = [...(realm?.quests ?? [])].sort((a, b) => {
    const aMatches = a.artifact_id === artifact.id ? 0 : 1
    const bMatches = b.artifact_id === artifact.id ? 0 : 1
    if (aMatches !== bMatches) return aMatches - bMatches
    return a.order_index - b.order_index
  })
  const currentQuest =
    activeQuest && realmQuests.some((q) => q.id === activeQuest.id) ? activeQuest : null
  const isContextRead = studiedIds.includes(artifact.id)
  const watchedCountForRealm = guide
    ? guide.videos.filter((v) => watchedVideos.includes(v.title)).length
    : 0

  const backdropImage = artifactImg?.src ?? guide?.imageUrl
  const backdropAlt = artifactImg?.alt ?? guide?.imageCaption ?? name

  return (
    <div className="relative min-h-screen bg-transparent text-royal-indigo overflow-hidden">
      {/* Dedicated Full-Page Historical & Cultural Backdrop (Replaces Global Background Only When Viewing This Artifact) */}
      {backdropImage && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1C140E]">
          <img
            src={backdropImage}
            alt={backdropAlt}
            className="w-full h-full object-cover blur-[2px] scale-105 opacity-90 transition-opacity duration-500"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(250, 241, 224, 0.54) 0%, rgba(244, 230, 202, 0.48) 50%, rgba(235, 214, 178, 0.62) 100%)',
            }}
          />
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative z-10 py-10 px-6 border-b border-gold-400/35 bg-parchment/60 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <Link to="/museum" className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 mb-8 transition-colors font-medium text-sm group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to Artifact Vault
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Artifact Visual */}
            <div className="flex-shrink-0">
              {artifactImg ? (
                <div className={`w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden ${pal.border} border-2 shadow-elevated bg-royal-navy/90`}>
                  <img
                    src={artifactImg.src}
                    alt={artifactImg.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className={`w-36 h-36 rounded-2xl ${pal.bg} ${pal.border} border-2 shadow-parchment flex items-center justify-center`}>
                  <Gem className={`w-16 h-16 ${pal.icon}`} />
                </div>
              )}
              <div className="mt-3 text-center text-2xl">{RARITY_ICONS[rarityKey] ?? '🏺'}</div>
            </div>

            {/* Header Info */}
            <div className="flex-1">
              <div className="flex items-center flex-wrap gap-3 mb-3">
                <span className={rarityClass(artifact.rarity)}>{artifact.rarity}</span>
                {artifact.realm_id && (
                  <Link to={`/realms/${artifact.realm_id}`} className="text-sm text-royal-indigo/60 hover:text-gold-600 transition-colors border border-royal-indigo/20 rounded-full px-3 py-0.5 bg-white/50">
                    📍 {realmName} →
                  </Link>
                )}
                {realmQuests.length > 0 && (
                  <a
                    href={isContextRead ? '#artifact-games' : '#artifact-context'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-royal-indigo text-parchment border border-gold/50 hover:bg-royal-accent transition-colors"
                  >
                    {isContextRead ? (
                      <>
                        <Gamepad2 className="w-3.5 h-3.5 text-gold" />
                        Play {realmQuests.length} Games ↓
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-3.5 h-3.5 text-gold" />
                        Read Context &amp; Unlock Games ↓
                      </>
                    )}
                  </a>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-indigo mb-4 leading-tight">{name}</h1>
              {description && (
                <p className="text-royal-indigo/75 text-lg leading-relaxed">{description}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail Body — Wide Side-by-Side Layout */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10 space-y-7">
        {/* 3-Step Learning Progress Strip */}
        {realm && realmQuests.length > 0 && (
          <div className="heritage-card p-3.5 border border-gold/35 flex flex-wrap items-center justify-between gap-2 text-xs">
            <a
              href="#artifact-context"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-colors ${
                isContextRead
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-royal-indigo text-parchment border border-gold/40'
              }`}
            >
              {isContextRead ? <CheckCircle2 className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5 text-gold" />}
              1. Read Context
            </a>
            <span className="text-royal-indigo/35 font-bold">→</span>
            <a
              href="#artifact-videos"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-colors ${
                watchedCountForRealm > 0
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-sandstone-100 text-royal-indigo/80 border border-gold/30 hover:border-gold'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-red-600" />
              2. Watch Videos {watchedCountForRealm > 0 ? `(${watchedCountForRealm} watched)` : '(By Interest)'}
            </a>
            <span className="text-royal-indigo/35 font-bold">→</span>
            <a
              href="#artifact-games"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-colors ${
                isContextRead
                  ? 'bg-gold/25 text-royal-indigo border border-gold'
                  : 'bg-stone-100 text-royal-indigo/45 border border-stone-300'
              }`}
            >
              {isContextRead ? <Unlock className="w-3.5 h-3.5 text-gold-dark" /> : <Lock className="w-3.5 h-3.5" />}
              3. Play Games
            </a>
          </div>
        )}

        {/* Top Side-by-Side Row: Artifact Details · Power & Realm · Ancient Lore */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Box 1: Artifact Metadata */}
          <div className="heritage-card p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-lg text-royal-indigo mb-4 border-b border-gold-400/25 pb-2">
                📋 Artifact Details
              </h3>
              <div className="space-y-3">
                {origin && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gold-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-royal-indigo/50 uppercase tracking-wide">Origin</p>
                      <p className="text-royal-indigo text-sm font-medium">{origin}</p>
                    </div>
                  </div>
                )}
                {era && (
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-royal-indigo/60 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-royal-indigo/50 uppercase tracking-wide">Era</p>
                      <p className="text-royal-indigo text-sm font-medium">{era}</p>
                    </div>
                  </div>
                )}
                {material && (
                  <div className="flex items-start gap-2">
                    <Layers className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-royal-indigo/50 uppercase tracking-wide">Material</p>
                      <p className="text-royal-indigo text-sm font-medium">{material}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Box 2: Power Attribute & Realm Connection */}
          <div className="heritage-card p-5 flex flex-col justify-between gap-4">
            {power && (
              <div>
                <div className="flex items-center gap-2 mb-2 border-b border-gold-400/25 pb-2">
                  <Zap className="w-5 h-5 text-gold-500" />
                  <h3 className="font-display text-lg text-royal-indigo">Power Attribute</h3>
                </div>
                <p className="text-royal-indigo/80 text-sm leading-relaxed">{power}</p>
              </div>
            )}
            {realm && (
              <Link
                to={`/realms/${realm.id}`}
                className="block p-3.5 rounded-xl border border-gold/35 bg-sandstone-50/90 hover:border-gold transition-all text-center"
              >
                <p className="text-[11px] text-royal-indigo/50 uppercase tracking-wide mb-0.5">Found in Realm</p>
                <p className="text-royal-indigo font-semibold font-display text-sm">{realmName}</p>
                <p className="text-xs text-gold-dark font-semibold mt-1">View Realm →</p>
              </Link>
            )}
          </div>

          {/* Box 3: Ancient Lore */}
          {lore && (
            <div className="heritage-card p-5 bg-gradient-to-br from-sandstone-100/80 to-parchment-light/95 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg text-royal-indigo mb-3 border-b border-gold-400/25 pb-2">
                  📖 Ancient Lore
                </h3>
                <p className="text-royal-indigo/85 leading-relaxed text-base italic font-serif">
                  &ldquo;{lore}&rdquo;
                </p>
              </div>
            </div>
          )}
        </div>

        {/* STEP 1: Artifact Historical & Cultural Context — Three Side-by-Side Text Boxes */}
        {artifactCtx && (
          <div id="artifact-context" className="heritage-card p-6 space-y-5 border border-gold/45">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-400/25 pb-3">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-5 h-5 text-gold-600 flex-shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-gold-dark">
                    Step 1 · Learn First
                  </p>
                  <h2 className="font-display text-2xl text-royal-indigo leading-tight">
                    History &amp; Cultural Context
                  </h2>
                </div>
              </div>
              {guide && (
                <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-gold/15 text-gold-dark border border-gold/35">
                  {guide.eraSummary}
                </span>
              )}
            </div>

            {/* Three Side-by-Side Narrative Text Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm leading-relaxed text-royal-indigo/85">
              <div className="p-5 rounded-xl bg-parchment-light/95 border border-gold/35 shadow-sm flex flex-col">
                <h3 className="font-display text-base font-bold text-royal-indigo mb-2.5 pb-2 border-b border-gold/25 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-gold-600 flex-shrink-0" />
                  Historical Background
                </h3>
                <p className="leading-relaxed">{artifactCtx.historicalBackground}</p>
              </div>

              <div className="p-5 rounded-xl bg-parchment-light/95 border border-gold/35 shadow-sm flex flex-col">
                <h3 className="font-display text-base font-bold text-royal-indigo mb-2.5 pb-2 border-b border-gold/25 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-royal-indigo/75 flex-shrink-0" />
                  Cultural &amp; Heritage Significance
                </h3>
                <p className="leading-relaxed">{artifactCtx.culturalSignificance}</p>
              </div>

              <div className="p-5 rounded-xl bg-parchment-light/95 border border-gold/35 shadow-sm flex flex-col">
                <h3 className="font-display text-base font-bold text-royal-indigo mb-2.5 pb-2 border-b border-gold/25 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  Craftsmanship &amp; Ancient Science
                </h3>
                <p className="leading-relaxed">{artifactCtx.craftAndScience}</p>
              </div>
            </div>

            {/* Key Heritage Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gold-400/20">
              {artifactCtx.keyFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="p-3.5 rounded-xl bg-sandstone-50/90 border border-gold/30"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark mb-0.5">
                    {fact.label}
                  </p>
                  <p className="text-xs font-semibold text-royal-indigo leading-snug">
                    {fact.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Confirm Context Read CTA */}
            <div className="pt-3 border-t border-gold-400/20 flex flex-wrap items-center justify-between gap-3">
              {isContextRead ? (
                <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-3.5 py-2 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                  Context Read! Explore any videos of interest below, then play the games.
                </div>
              ) : (
                <>
                  <p className="text-xs text-royal-indigo/70">
                    Finished reading the history &amp; culture above? Confirm to unlock the games below.
                  </p>
                  <button
                    type="button"
                    onClick={() => markContextStudied(artifact.id)}
                    className="heritage-btn-gold py-2 px-4 text-xs font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4" /> I&apos;ve Read the Context — Unlock Games
                  </button>
                </>
              )}
            </div>
          </div>
        )}

          {/* STEP 2: Broader Realm History, Monument Preview & Curated Videos (Optional by Interest) */}
          {guide && (
            <div id="artifact-videos" className="heritage-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <img
                  src={guide.imageUrl}
                  alt={guide.imageCaption}
                  className="w-full sm:w-36 h-28 object-cover rounded-xl border border-gold/40 shadow-sm flex-shrink-0"
                />
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-gold-dark">
                    Step 2 · Explore &amp; Watch Based on Your Interest
                  </p>
                  <p className="text-xs font-bold text-royal-indigo">
                    Realm Civilization Context · {realmName}
                  </p>
                  <p className="text-xs font-semibold text-royal-indigo/60">{guide.imageCaption}</p>
                  <p className="text-sm text-royal-indigo/80 leading-relaxed">
                    {guide.culturalContext}
                  </p>
                </div>
              </div>

              {guide.videos.length > 0 && (
                <div className="pt-3 border-t border-gold-400/20">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-royal-indigo/70 flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-red-600" />
                      Watch Documentaries Based on Your Interest (Optional)
                    </h3>
                    {watchedCountForRealm > 0 && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        ✓ {watchedCountForRealm} / {guide.videos.length} explored
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {guide.videos.map((v) => {
                      const isWatched = watchedVideos.includes(v.title)
                      return (
                        <a
                          key={v.title}
                          href={v.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleVideoClick(v.title)}
                          className={`group p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                            isWatched
                              ? 'bg-emerald-50/70 border-emerald-300'
                              : 'bg-parchment-light hover:bg-sandstone-100 border-gold/30 hover:border-gold'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-royal-indigo group-hover:text-gold-dark line-clamp-2">
                              {v.title}
                            </p>
                            <p className="text-[11px] text-royal-indigo/60 mt-0.5 line-clamp-2">
                              {v.topic}
                            </p>
                            <p className="text-[10px] font-semibold text-royal-indigo/50 mt-1">
                              {v.channel} {isWatched && <span className="text-emerald-700 font-bold">· ✓ Watched</span>}
                            </p>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-gold-600 flex-shrink-0 mt-0.5" />
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Playable Games for This History & Culture (Unlocked After Reading Context) */}
          {realm && realmQuests.length > 0 && (
            <div id="artifact-games" className="heritage-card p-6 border-2 border-gold/45 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-400/25 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-royal-indigo text-gold flex items-center justify-center border border-gold/40">
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-gold-dark">
                      Step 3 · Apply What You Learned
                    </p>
                    <h2 className="font-display text-2xl text-royal-indigo leading-tight">
                      Play Games — {realmName}
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isContextRead ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      <Lock className="w-3 h-3" /> Read Context First
                    </span>
                  )}
                  {currentQuest && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveQuest(null)
                        setGameReward(null)
                      }}
                      className="heritage-btn-ghost py-1.5 px-3 text-xs"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> All {realmQuests.length} Games
                    </button>
                  )}
                </div>
              </div>

              {!isContextRead && (
                <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-royal-indigo/85">
                      <p className="font-bold text-royal-indigo">Read the History &amp; Cultural Context first to unlock these games</p>
                      <p className="text-royal-indigo/70 mt-0.5">
                        Review Step 1 above (and watch any documentaries of interest in Step 2), then confirm to begin playing.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a
                      href="#artifact-context"
                      className="heritage-btn-ghost py-1.5 px-3 text-xs whitespace-nowrap"
                    >
                      ↑ Read Context
                    </a>
                    <button
                      type="button"
                      onClick={() => markContextStudied(artifact.id)}
                      className="heritage-btn-gold py-1.5 px-3 text-xs font-bold whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> I&apos;ve Read It
                    </button>
                  </div>
                </div>
              )}

              {isContextRead && currentQuest ? (
                <div className="space-y-4">
                  {/* Active Game Tutorial Banner */}
                  {guide?.tutorials[currentQuest.order_index] && (
                    <div className="p-3.5 rounded-xl bg-sandstone-50 border border-gold/30 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wider text-gold-dark flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5" />
                          How to Play: {guide.tutorials[currentQuest.order_index].gameName}
                        </span>
                        <span className="text-xs font-bold text-royal-indigo/70">
                          +{currentQuest.xp_reward} XP
                        </span>
                      </div>
                      <p className="text-xs font-medium text-royal-indigo/80">
                        {guide.tutorials[currentQuest.order_index].goal}
                      </p>
                      <ol className="list-decimal list-inside space-y-1 text-xs text-royal-indigo/75">
                        {guide.tutorials[currentQuest.order_index].steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Victory Reward Banner */}
                  {gameReward ? (
                    <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 border-2 border-emerald-400/60 text-center space-y-3">
                      <Trophy className="w-10 h-10 text-gold-500 mx-auto" />
                      <h3 className="font-display text-xl font-bold text-royal-indigo">
                        {gameReward.already_completed ? 'Trial Replayed!' : 'Trial Completed!'}
                      </h3>
                      <p className="text-sm text-royal-indigo/75">
                        Score: <strong>{gameReward.score}</strong> pts · Total XP: <strong>{gameReward.total_xp}</strong> (Lv.{gameReward.new_level})
                      </p>
                      <div className="flex items-center justify-center flex-wrap gap-3 text-xs font-bold">
                        <span className="px-3 py-1 rounded-full bg-gold/20 text-gold-dark flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" /> +{gameReward.xp_earned} XP
                        </span>
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> +{gameReward.smriti_shards_earned} Smriti Shards
                        </span>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Database
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setGameReward(null)}
                          className="heritage-btn-gold py-2 px-4 text-xs"
                        >
                          Play Again
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveQuest(null)
                            setGameReward(null)
                          }}
                          className="heritage-btn-ghost py-2 px-4 text-xs"
                        >
                          Choose Another Game
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl overflow-hidden border border-gold/30 bg-parchment/80 p-3">
                      <MiniGameArena
                        key={currentQuest.id}
                        questId={currentQuest.id}
                        realmId={realm.id}
                        orderIndex={currentQuest.order_index}
                        lang="en"
                        onComplete={(res) => {
                          completeMutation.mutate({ questId: currentQuest.id, res })
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {realmQuests.map((q) => {
                    const tutorial = guide?.tutorials[q.order_index]
                    const unlocksThisArtifact = q.artifact_id === artifact.id
                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                          !isContextRead
                            ? 'bg-parchment-light/60 border-stone-300/70 opacity-80'
                            : unlocksThisArtifact
                            ? 'bg-gradient-to-br from-gold/10 to-parchment border-gold/60 shadow-sm'
                            : 'bg-parchment-light/90 border-gold/30 hover:border-gold/55'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-1.5">
                              {unlocksThisArtifact && (
                                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-royal-indigo text-gold border border-gold/50">
                                  ★ Unlocks This Artifact
                                </span>
                              )}
                              <span className={diffClass(q.difficulty)}>{q.difficulty}</span>
                              <span className="text-xs font-bold text-gold-dark flex items-center gap-0.5">
                                <Zap className="w-3 h-3" /> +{q.xp_reward} XP
                              </span>
                            </div>
                            <h3 className="font-display text-lg font-bold text-royal-indigo">
                              {tutorial?.gameName ?? q.title}
                            </h3>
                            <p className="text-xs text-royal-indigo/70">
                              {tutorial?.goal ?? q.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isContextRead ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveQuest(q)
                                  setGameReward(null)
                                }}
                                className="heritage-btn-gold py-2 px-4 text-xs font-bold whitespace-nowrap"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" /> Play Here
                              </button>
                            ) : (
                              <a
                                href="#artifact-context"
                                className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-lg bg-stone-200/80 text-royal-indigo/60 border border-stone-300 text-xs font-bold whitespace-nowrap hover:bg-stone-200"
                              >
                                <Lock className="w-3.5 h-3.5" /> Read Context First
                              </a>
                            )}
                          </div>
                        </div>

                        {tutorial && tutorial.steps.length > 0 && (
                          <div className="pt-2 border-t border-gold/20 text-[11px] text-royal-indigo/70">
                            <span className="font-bold text-royal-indigo/85">How to Play: </span>
                            {tutorial.steps.join(' ')}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  )
}
