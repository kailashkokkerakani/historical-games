import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { X, Gamepad2, Zap, Sparkles, ArrowLeft, CheckCircle2, Trophy, Gem, ExternalLink, HelpCircle, Video } from 'lucide-react'
import { fetchRealms, completeQuest } from '../api'
import { useLangStore, useExplorerStore } from '../store'
import { t, REALM_COLORS, diffClass, rarityClass } from '../utils'
import { REALM_GUIDES } from '../data/realmGuides'
import { MiniGameArena } from '../games/GameRegistry'
import type { Realm, Quest, QuestCompleteResponse } from '../types'
import type { MiniGameResult } from '../games/types'

interface GameLauncherModalProps {
  open: boolean
  onClose: () => void
}

export default function GameLauncherModal({ open, onClose }: GameLauncherModalProps) {
  const { lang } = useLangStore()
  const { activeExplorerId } = useExplorerStore()
  const queryClient = useQueryClient()

  const [selectedQuest, setSelectedQuest] = useState<{ realm: Realm; quest: Quest } | null>(null)
  const [reward, setReward] = useState<QuestCompleteResponse | null>(null)

  const { data: realms = [], isLoading } = useQuery<Realm[]>({
    queryKey: ['realms'],
    queryFn: fetchRealms,
    enabled: open,
  })

  const completeMutation = useMutation({
    mutationFn: ({ questId, res }: { questId: number; res: MiniGameResult }) =>
      completeQuest(questId, { explorer_id: activeExplorerId, score: res.score, notes: res.notes }),
    onSuccess: (data) => {
      setReward(data)
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['admin-participants'] })
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
    },
  })

  if (!open) return null

  const handleClose = () => {
    setSelectedQuest(null)
    setReward(null)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-royal-indigo/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-parchment border-2 border-gold-400/60 shadow-royal-gold text-royal-indigo">
        {/* Blurred historical background when playing a specific realm's game */}
        {selectedQuest && REALM_GUIDES[selectedQuest.realm.id] && (
          <div className="pointer-events-none sticky top-0 h-0 overflow-visible z-0">
            <div className="w-full h-[85vh] overflow-hidden relative">
              <img
                src={REALM_GUIDES[selectedQuest.realm.id].imageUrl}
                alt={REALM_GUIDES[selectedQuest.realm.id].imageCaption}
                className="w-full h-full object-cover blur-[3px] scale-105 opacity-55"
              />
              <div className="absolute inset-0 bg-parchment/55" />
            </div>
          </div>
        )}
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-parchment-light/95 backdrop-blur-md border-b border-gold/30">
          <div className="flex items-center gap-3">
            {selectedQuest && (
              <button
                onClick={() => {
                  setSelectedQuest(null)
                  setReward(null)
                }}
                className="p-1.5 rounded-lg bg-sandstone-100 hover:bg-sandstone-200 border border-gold/30 text-royal-indigo transition-colors"
                title="Back to all games"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-9 h-9 rounded-xl bg-royal-indigo text-gold flex items-center justify-center border border-gold/40">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-royal-indigo">
                {selectedQuest
                  ? t(selectedQuest.quest.translations, lang, 'title', selectedQuest.quest.title)
                  : lang === 'te'
                  ? 'హెరిటేజ్ గేమ్ ఆర్కేడ్'
                  : lang === 'hi'
                  ? 'हेरिटेज खेल मंडप'
                  : 'HeritagePlay — Interactive Trials Arcade'}
              </h2>
              <p className="text-xs text-royal-indigo/60">
                {selectedQuest
                  ? t(selectedQuest.realm.translations, lang, 'name', selectedQuest.realm.name)
                  : lang === 'te'
                  ? '6 భారతీయ రాజ్యాల నుండి ఏదైనా ఇంటరాక్టివ్ పజిల్ లేదా సాహస క్రీడను ఎంచుకోండి'
                  : lang === 'hi'
                  ? '6 भारतीय राज्यों में से कोई भी इंटरैक्टिव पहेली या साहसिक खेल चुनें'
                  : 'Launch any interactive cultural mini-game across all 6 realms of India'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedQuest && (
              <Link
                to={`/quests/${selectedQuest.quest.id}/play`}
                onClick={handleClose}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sandstone-100 hover:bg-sandstone-200 border border-gold/30 text-royal-indigo transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Full Screen
              </Link>
            )}
            <button
              onClick={handleClose}
              className="p-2 rounded-lg text-royal-indigo/70 hover:text-royal-indigo hover:bg-sandstone-100 border border-gold/30 transition-colors"
              aria-label="Close games modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 p-6">
          {!selectedQuest ? (
            isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-40 rounded-xl bg-sandstone-100 animate-pulse border border-gold/20" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {realms.map((realm, idx) => {
                  const color = REALM_COLORS[idx % REALM_COLORS.length]
                  const realmName = t(realm.translations, lang, 'name', realm.name)
                  const realmTheme = t(realm.translations, lang, 'theme', realm.theme)

                  const guide = REALM_GUIDES[realm.id]

                  return (
                    <div
                      key={realm.id}
                      className="relative overflow-hidden heritage-card p-5 border border-gold/35 bg-gradient-to-br from-white/70 to-sandstone-50/70 flex flex-col justify-between gap-4"
                    >
                      {guide && (
                        <>
                          <img
                            src={guide.imageUrl}
                            alt={guide.imageCaption}
                            className="absolute inset-0 w-full h-full object-cover blur-[2px] scale-105 opacity-40 pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-parchment/75 via-parchment/65 to-parchment/80 pointer-events-none" />
                        </>
                      )}
                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-royal-indigo/60">
                            <span
                              className="w-3 h-3 rounded-full inline-block"
                              style={{ background: color.pin }}
                            />
                            Realm {realm.order_index} · {realm.region ?? realm.era}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gold/15 text-gold-dark border border-gold/30">
                            {realm.quests?.length ?? 0} Trials
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-royal-indigo">{realmName}</h3>
                        <p className="text-xs text-gold-dark font-medium mt-0.5">{realmTheme}</p>
                      </div>

                      <div className="relative z-10 space-y-2">
                        {(realm.quests ?? []).map((q) => {
                          const tutorial = REALM_GUIDES[realm.id]?.tutorials[q.order_index]
                          return (
                            <div
                              key={q.id}
                              className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-parchment border border-gold/25 hover:border-gold transition-colors"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center flex-wrap gap-1.5 mb-0.5">
                                  <span className={diffClass(q.difficulty)}>{q.difficulty}</span>
                                  <span className="text-[11px] font-bold text-gold-dark flex items-center gap-0.5">
                                    <Zap className="w-3 h-3" /> +{q.xp_reward} XP
                                  </span>
                                </div>
                                <p className="text-sm font-semibold text-royal-indigo truncate">
                                  {tutorial ? tutorial.gameName : t(q.translations, lang, 'title', q.title)}
                                </p>
                                {tutorial && (
                                  <p className="text-[11px] text-royal-indigo/60 truncate">{tutorial.goal}</p>
                                )}
                              </div>
                              <button
                                onClick={() => {
                                  setReward(null)
                                  setSelectedQuest({ realm, quest: q })
                                }}
                                className="heritage-btn-gold py-1.5 px-3 text-xs flex items-center gap-1.5 flex-shrink-0"
                              >
                                <Gamepad2 className="w-3.5 h-3.5" />
                                {lang === 'te' ? 'ఆడు' : lang === 'hi' ? 'खेलें' : 'Play'}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          ) : (
            <div className="space-y-5">
              {/* Reward Unlock Banner */}
              {reward && (
                <div className="heritage-card p-5 border-2 border-gold-400/60 bg-gradient-to-br from-green-50 via-parchment to-gold-400/10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-green-700 font-bold text-sm">
                        <CheckCircle2 className="w-5 h-5" />
                        {reward.already_completed
                          ? 'Practice Mastery Recorded! (Rewards previously claimed)'
                          : 'Heritage Trial Completed & Rewards Unlocked!'}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs font-bold">
                        <span className="text-gold-700 flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" /> +{reward.xp_earned} XP (Total: {reward.total_xp})
                        </span>
                        <span className="text-amber-700 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> +{reward.smriti_shards_earned} Smriti Shards
                        </span>
                        <span className="text-royal-indigo flex items-center gap-1">
                          <Trophy className="w-3.5 h-3.5" /> Score: {reward.score}/100
                        </span>
                      </div>
                      {reward.unlocked_artifact && (
                        <div className="pt-1 flex items-center gap-2 text-xs">
                          <Gem className="w-3.5 h-3.5 text-gold-500" />
                          <span className="font-semibold">
                            {t(reward.unlocked_artifact.translations, lang, 'name', reward.unlocked_artifact.name)}
                          </span>
                          <span className={rarityClass(reward.unlocked_artifact.rarity)}>
                            {reward.unlocked_artifact.rarity}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedQuest(null)
                        setReward(null)
                      }}
                      className="heritage-btn-ghost py-1.5 px-3 text-xs"
                    >
                      Choose Another Trial
                    </button>
                  </div>
                </div>
              )}

              {/* Tutorial & YouTube Context Bar */}
              {(() => {
                const guide = REALM_GUIDES[selectedQuest.realm.id]
                const tutorial = guide?.tutorials[selectedQuest.quest.order_index]
                if (!tutorial) return null
                return (
                  <div className="p-4 rounded-xl bg-sandstone-50 border border-gold/30 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-royal-indigo">
                        <HelpCircle className="w-4 h-4 text-gold-600" />
                        <span>How to Play: {tutorial.gameName}</span>
                      </div>
                      {guide.videos[0] && (
                        <a
                          href={guide.videos[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                        >
                          <Video className="w-3.5 h-3.5" /> Watch History Video <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-royal-indigo/75">
                      <strong>Goal:</strong> {tutorial.goal}
                    </p>
                    <ol className="list-decimal list-inside space-y-0.5 text-xs text-royal-indigo/70">
                      {tutorial.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </div>
                )
              })()}

              {/* Embedded Mini-Game Arena */}
              <div className="heritage-card p-5 border-gold-400/30">
                <MiniGameArena
                  questId={selectedQuest.quest.id}
                  realmId={selectedQuest.quest.realm_id}
                  orderIndex={selectedQuest.quest.order_index}
                  lang={lang}
                  onComplete={(res) =>
                    completeMutation.mutate({ questId: selectedQuest.quest.id, res })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
