import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Gamepad2, Sparkles, Zap, Gem, Trophy, CheckCircle2, HelpCircle, Video, ExternalLink } from 'lucide-react'
import { fetchQuest, fetchRealm, fetchExplorerSummary, completeQuest } from '../api'
import { useLangStore, useExplorerStore } from '../store'
import { t, rarityClass, diffClass } from '../utils'
import { REALM_GUIDES } from '../data/realmGuides'
import { MiniGameArena } from '../games/GameRegistry'
import type { MiniGameResult } from '../games/types'
import type { QuestCompleteResponse } from '../types'

export default function QuestPlayPage() {
  const { id } = useParams<{ id: string }>()
  const questId = Number(id)
  const { lang } = useLangStore()
  const { activeExplorerId } = useExplorerStore()
  const queryClient = useQueryClient()
  const [reward, setReward] = useState<QuestCompleteResponse | null>(null)

  const { data: quest, isLoading, isError } = useQuery({
    queryKey: ['quest', questId],
    queryFn: () => fetchQuest(questId),
    enabled: !!id,
  })

  const { data: realm } = useQuery({
    queryKey: ['realm', quest?.realm_id],
    queryFn: () => fetchRealm(quest!.realm_id),
    enabled: !!quest?.realm_id,
  })

  const { data: explorerSummary } = useQuery({
    queryKey: ['explorer-summary', activeExplorerId],
    queryFn: () => fetchExplorerSummary(activeExplorerId),
    enabled: !!activeExplorerId,
  })

  const completeMutation = useMutation({
    mutationFn: (res: MiniGameResult) =>
      completeQuest(questId, { explorer_id: activeExplorerId, score: res.score, notes: res.notes }),
    onSuccess: (data) => {
      setReward(data)
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-royal-indigo/60 font-display">Loading Heritage Trial...</p>
        </div>
      </div>
    )
  }

  if (isError || !quest) {
    return (
      <div className="p-6 text-center text-red-500 font-display">
        Quest not found. <Link to="/" className="underline text-gold-600 ml-2">Return to Map</Link>
      </div>
    )
  }

  const questTitle = t(quest.translations, lang, 'title', quest.title)
  const questDesc = t(quest.translations, lang, 'description', quest.description)
  const realmName = realm ? t(realm.translations, lang, 'name', realm.name) : `Realm #${quest.realm_id}`
  const exp = explorerSummary?.explorer
  const guide = REALM_GUIDES[quest.realm_id]
  const tutorial = guide?.tutorials[quest.order_index]

  return (
    <div className="relative min-h-screen bg-transparent text-royal-indigo overflow-hidden">
      {/* Blurred historical background */}
      {guide && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={guide.imageUrl}
            alt={guide.imageCaption}
            className="w-full h-full object-cover blur-[3px] scale-105 opacity-60"
          />
          <div className="absolute inset-0 bg-parchment/45" />
        </div>
      )}
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link to={`/realms/${quest.realm_id}`} className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 text-sm group font-medium transition-colors">
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            {lang === 'te' ? `${realmName}కు తిరిగి` : lang === 'hi' ? `${realmName} पर वापस` : `Back to ${realmName}`}
          </Link>

          {exp && (
            <div className="flex items-center gap-3 bg-white/70 border-2 border-gold-400/40 rounded-full px-4 py-1.5 text-xs shadow-sm">
              <span className="font-semibold text-royal-indigo">{exp.name} (Lv.{exp.level})</span>
              <span className="text-gold-600 font-bold flex items-center gap-1">
                <Zap size={12} /> {exp.xp} XP
              </span>
              <span className="text-amber-600 font-bold flex items-center gap-1">
                <Sparkles size={12} /> {exp.smriti_shards} Shards
              </span>
            </div>
          )}
        </div>

        {/* Quest Header Card */}
        <div className="heritage-card p-6 mb-6 bg-gradient-to-br from-royal-indigo/8 via-parchment to-gold-400/8 border-gold-400/40">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Gamepad2 className="w-4 h-4 text-gold-500" />
                <span className={diffClass(quest.difficulty)}>{quest.difficulty}</span>
                <span className="text-xs text-gold-600 font-bold flex items-center gap-1 bg-gold-400/10 border border-gold-400/20 rounded-full px-2 py-0.5">
                  <Zap size={12} /> +{quest.xp_reward} XP
                </span>
                <span className="text-xs text-amber-600 font-bold flex items-center gap-1 bg-amber-400/10 border border-amber-400/20 rounded-full px-2 py-0.5">
                  <Sparkles size={12} /> +{Math.max(15, Math.round(quest.xp_reward / 5))} Smriti Shards
                </span>
                {tutorial && (
                  <span className="text-xs font-bold flex items-center gap-1 bg-royal-indigo text-parchment rounded-full px-2.5 py-0.5 border border-gold/40">
                    <Gamepad2 size={11} className="text-gold" /> {tutorial.gameName}
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-royal-indigo">{questTitle}</h1>
              <p className="text-xs sm:text-sm text-royal-indigo/60 mt-1.5 leading-relaxed">{questDesc}</p>
            </div>
            {quest.reward_artifact && (
              <Link
                to={`/artifacts/${quest.reward_artifact.id}`}
                className="flex-shrink-0 heritage-card p-3 border-gold-400/40 hover:border-gold-400 transition-all hover:shadow-parchment bg-gradient-to-br from-gold-400/10 to-transparent"
              >
                <div className="text-xs text-royal-indigo/45 mb-1">🏆 Artifact Reward</div>
                <div className="flex items-center gap-2">
                  <Gem className="w-4 h-4 text-gold-500" />
                  <span className="text-xs font-semibold text-royal-indigo">
                    {t(quest.reward_artifact.translations, lang, 'name', quest.reward_artifact.name)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>

        {/* Reward Unlock Banner */}
        {reward && (
          <div className="heritage-card p-6 mb-6 border-2 border-gold-400/60 bg-gradient-to-br from-green-50 via-parchment to-gold-400/10 shadow-gold-glow">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-green-700 font-bold text-sm flex-wrap">
                  <CheckCircle2 className="w-5 h-5" />
                  {reward.already_completed
                    ? '🎯 Practice Mastery Recorded! (Rewards previously claimed)'
                    : '🎉 Heritage Trial Completed & Rewards Unlocked!'}
                  {reward.leveled_up && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-gold-400 text-royal-indigo text-xs font-extrabold uppercase animate-pulse">
                      ⬆ Level Up → Lv.{reward.new_level}!
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="text-gold-700 font-bold flex items-center gap-1">
                    <Zap className="w-4 h-4" /> +{reward.xp_earned} XP (Total: {reward.total_xp})
                  </span>
                  <span className="text-amber-700 font-bold flex items-center gap-1">
                    <Sparkles className="w-4 h-4" /> +{reward.smriti_shards_earned} Smriti Shards (Total: {reward.total_smriti_shards})
                  </span>
                  <span className="text-royal-indigo font-bold flex items-center gap-1">
                    <Trophy className="w-4 h-4" /> Score: {reward.score}/100
                  </span>
                </div>

                {reward.unlocked_artifact && (
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <span className="text-xs text-royal-indigo/60">🏛 Unlocked Museum Artifact:</span>
                    <Link
                      to={`/artifacts/${reward.unlocked_artifact.id}`}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-400/15 border border-gold-400/40 hover:border-gold-500 text-xs font-bold text-royal-indigo transition-all"
                    >
                      <Gem className="w-3.5 h-3.5 text-gold-500" />
                      {t(reward.unlocked_artifact.translations, lang, 'name', reward.unlocked_artifact.name)}
                      <span className={rarityClass(reward.unlocked_artifact.rarity)}>{reward.unlocked_artifact.rarity}</span>
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link to="/museum" className="heritage-btn-ghost py-2 px-3 text-xs">
                  {lang === 'en' ? '🏛 Artifact Vault' : lang === 'te' ? '🏛 వాల్ట్' : '🏛 भंडार'}
                </Link>
                <Link to="/dashboard" className="heritage-btn-gold py-2 px-3 text-xs">
                  {lang === 'en' ? '📜 Chronicle Stats' : lang === 'te' ? '📜 చరిత్ర' : '📜 इतिहास'}
                </Link>
              </div>
            </div>
          </div>
        )}

        {completeMutation.isError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs">
            ⚠ Failed to save quest completion to backend. Please retry.
          </div>
        )}

        {/* How to Play Tutorial & Cultural Context */}
        {tutorial && (
          <div className="heritage-card p-4 mb-6 border border-gold-400/35 bg-sandstone-50/80">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm font-bold text-royal-indigo mb-1">
                  <HelpCircle className="w-4 h-4 text-gold-600" />
                  <span>How to Play: {tutorial.gameName}</span>
                </div>
                <p className="text-xs text-royal-indigo/75 mb-2">
                  <strong>Goal:</strong> {tutorial.goal}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-royal-indigo/70">
                  {tutorial.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
              {guide?.videos[0] && (
                <div className="md:w-72 flex-shrink-0 p-3 rounded-xl bg-parchment border border-gold-400/30">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-red-600 flex items-center gap-1 mb-1">
                    <Video className="w-3.5 h-3.5" /> History &amp; Culture Context
                  </div>
                  <p className="text-[11px] text-royal-indigo/70 line-clamp-3 mb-2">{guide.culturalContext}</p>
                  <a
                    href={guide.videos[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                  >
                    Watch {guide.videos[0].title} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Playable Mini-Game Arena */}
        <div className="heritage-card p-5 border-gold-400/30 shadow-parchment">
          <MiniGameArena
            questId={quest.id}
            realmId={quest.realm_id}
            orderIndex={quest.order_index}
            lang={lang}
            onComplete={(res) => completeMutation.mutate(res)}
          />
        </div>
      </div>
    </div>
  )
}
