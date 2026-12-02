import { useState, type ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { User, Star, Trophy, Gem, BookOpen, TrendingUp, ChevronDown, Zap, CheckCircle2, Sparkles, Gamepad2 } from 'lucide-react'
import { fetchExplorers, fetchExplorerSummary, fetchExplorer, completeQuest } from '../api'
import { useLangStore, useExplorerStore } from '../store'
import { t, fmtXP, rarityClass, tierColor } from '../utils'
import { getArtifactImage } from '../data/artifactImages'
import type { Explorer, ExplorerSummary, ExplorerDetail } from '../types'

const STATE_FLAGS: Record<string, string> = {
  'Andhra Pradesh': '🛕', 'Telangana': '🌿', 'Tamil Nadu': '🏺',
  'Karnataka': '🌊', 'Kerala': '🌴', 'Maharashtra': '🦁',
  'Rajasthan': '🏰', 'Bihar': '🧘', 'Odisha': '🎨',
  'Assam': '🌺', 'Delhi': '🕌', 'Gujarat': '🦚', 'West Bengal': '🐯',
}

export default function DashboardPage() {
  const { lang } = useLangStore()
  const { activeExplorerId, setActiveExplorer } = useExplorerStore()
  const [showSelector, setShowSelector] = useState(false)
  const queryClient = useQueryClient()

  const { data: explorers = [] } = useQuery<Explorer[]>({
    queryKey: ['explorers'],
    queryFn: () => fetchExplorers(),
  })

  const { data: summary, isLoading: summaryLoading } = useQuery<ExplorerSummary>({
    queryKey: ['explorer-summary', activeExplorerId],
    queryFn: () => fetchExplorerSummary(activeExplorerId),
    enabled: !!activeExplorerId,
  })

  const { data: detail } = useQuery<ExplorerDetail>({
    queryKey: ['explorer-detail', activeExplorerId],
    queryFn: () => fetchExplorer(activeExplorerId),
    enabled: !!activeExplorerId,
  })

  const completeMutation = useMutation({
    mutationFn: (questId: number) =>
      completeQuest(questId, { explorer_id: activeExplorerId, score: 95, notes: 'Completed from Explorer Dashboard.' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
    },
  })

  const activeExplorer = explorers.find((e) => e.id === activeExplorerId)
  const explorerInfo = summary?.explorer
  const stats = summary?.statistics
  const totalXP = explorerInfo?.xp ?? 0
  const xpProgress = ((totalXP % 500) / 500) * 100
  const level = explorerInfo?.level ?? Math.floor(totalXP / 500) + 1

  return (
    <div className="min-h-screen bg-transparent text-royal-indigo">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-royal-indigo/8 to-transparent border-b border-gold-400/20 py-6 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-royal-indigo">
              {lang === 'en' ? '📜 Chronicle Stats' : lang === 'te' ? '📜 చరిత్ర గణాంకాలు' : '📜 इतिहास सांख्यिकी'}
            </h1>
            <p className="text-royal-indigo/55 text-sm mt-1">
              {lang === 'en' ? 'Your heritage expedition progress & collected relics' : lang === 'te' ? 'మీ వారసత్వ యాత్ర పురోగతి' : 'आपकी विरासत अभियान प्रगति'}
            </p>
          </div>

          {/* Explorer Selector */}
          <div className="relative">
            <button
              onClick={() => setShowSelector((s) => !s)}
              className="flex items-center gap-2 bg-white/70 border-2 border-gold-400/50 rounded-xl px-4 py-2.5 hover:border-gold-400 transition-all shadow-sm hover:shadow-parchment font-medium text-royal-indigo"
            >
              <User className="w-4 h-4 text-gold-500" />
              <span className="text-sm">{activeExplorer?.name ?? 'Select Explorer'}</span>
              <ChevronDown className={`w-4 h-4 text-royal-indigo/40 transition-transform ${showSelector ? 'rotate-180' : ''}`} />
            </button>
            {showSelector && (
              <div className="absolute right-0 mt-2 w-64 bg-parchment border-2 border-gold-400/40 rounded-xl shadow-royal-gold z-50 overflow-hidden">
                {explorers.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => { setActiveExplorer(e.id); setShowSelector(false) }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gold-400/10 transition-colors flex items-center gap-3 ${e.id === activeExplorerId ? 'bg-gold-400/15 text-gold-700 font-semibold' : 'text-royal-indigo'}`}
                  >
                    <span className="text-lg">{STATE_FLAGS[e.home_state ?? ''] ?? '🧭'}</span>
                    <div>
                      <p className="font-semibold">{e.name}</p>
                      <p className="text-xs text-royal-indigo/40">{e.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {summaryLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="heritage-card p-5 h-32 animate-pulse bg-sandstone/50" />
            ))}
          </div>
        ) : !summary || !explorerInfo ? (
          <div className="text-center py-24 text-royal-indigo/35">
            <div className="text-6xl mb-4">🧭</div>
            <p className="font-display text-xl text-royal-indigo/50">
              {lang === 'en' ? 'Select an explorer to view their Chronicle Stats' : lang === 'te' ? 'చరిత్ర గణాంకాలు చూడటానికి అన్వేషకుడిని ఎంచుకోండి' : 'Chronicle Stats देखने के लिए एक अन्वेषक चुनें'}
            </p>
          </div>
        ) : (
          <>
            {/* Explorer Profile Card */}
            <div className="heritage-card p-6 mb-8 flex flex-col md:flex-row gap-6 items-start bg-gradient-to-br from-white/80 to-parchment">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-400/30 to-royal-indigo/20 border-3 border-gold-400/60 flex items-center justify-center text-5xl shadow-gold-glow">
                  {STATE_FLAGS[explorerInfo.home_state ?? ''] ?? '🧭'}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h2 className="font-display text-3xl font-bold text-royal-indigo">{explorerInfo.name}</h2>
                  <span className={`${tierColor(totalXP)} text-xs px-2 py-0.5 rounded-full font-bold border`}>
                    Lv.{level}
                  </span>
                </div>
                <p className="text-gold-600 italic mb-1 font-medium">{explorerInfo.title}</p>
                {explorerInfo.home_state && (
                  <p className="text-xs text-royal-indigo/40 mb-3">📍 {explorerInfo.home_state}</p>
                )}
                {explorerInfo.bio && (
                  <p className="text-royal-indigo/70 text-sm leading-relaxed mb-4 max-w-xl">{explorerInfo.bio}</p>
                )}

                {/* XP Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-royal-indigo/50 mb-1 max-w-sm">
                    <span>{fmtXP(totalXP)} XP</span>
                    <span>Level {level} → {level + 1}</span>
                  </div>
                  <div className="xp-bar w-full max-w-sm">
                    <div className="xp-bar-fill transition-all duration-1000" style={{ width: `${xpProgress}%` }} />
                  </div>
                  <p className="text-xs text-royal-indigo/35 mt-1">
                    {500 - (totalXP % 500)} XP to next level
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 flex-shrink-0">
                <div className="text-center bg-gold-400/10 border border-gold-400/30 rounded-xl px-4 py-3">
                  <div className="font-display text-3xl font-bold text-gold-600 flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5" />{explorerInfo.smriti_shards ?? 0}
                  </div>
                  <div className="text-xs text-royal-indigo/50 uppercase tracking-wide mt-0.5">
                    {lang === 'en' ? 'Smriti Shards' : lang === 'te' ? 'స్మృతి శకలాలు' : 'स्मृति कण'}
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-display text-xl font-bold text-royal-indigo">{(stats?.total_score_accumulated ?? 0).toLocaleString()}</div>
                  <div className="text-xs text-royal-indigo/40 uppercase tracking-wide">
                    {lang === 'en' ? 'Total Score' : lang === 'te' ? 'మొత్తం స్కోర్' : 'कुल स्कोर'}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<BookOpen className="w-5 h-5 text-gold-500" />} value={stats?.quests_completed ?? 0}
                label={lang === 'en' ? 'Quests Completed' : lang === 'te' ? 'పూర్తయిన క్వెస్ట్లు' : 'पूर्ण खोजें'} accent="gold" />
              <StatCard icon={<TrendingUp className="w-5 h-5 text-royal-indigo" />} value={stats?.quests_in_progress ?? 0}
                label={lang === 'en' ? 'In Progress' : lang === 'te' ? 'జరుగుతున్నవి' : 'प्रगति में'} accent="indigo" />
              <StatCard icon={<Gem className="w-5 h-5 text-purple-500" />} value={stats?.artifacts_unlocked_count ?? 0}
                label={lang === 'en' ? 'Artifacts' : lang === 'te' ? 'కళాఖండాలు' : 'कलाकृतियां'} accent="purple" />
              <StatCard icon={<Star className="w-5 h-5 text-amber-500" />} value={level}
                label={lang === 'en' ? 'Explorer Level' : lang === 'te' ? 'అన్వేషక స్థాయి' : 'अन्वेषक स्तर'} accent="amber" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Collected Artifacts */}
              <div>
                <h3 className="font-display text-xl text-royal-indigo mb-4 flex items-center gap-2">
                  <Gem className="w-5 h-5 text-gold-500" />
                  {lang === 'en' ? 'Collected Artifacts' : lang === 'te' ? 'సేకరించిన కళాఖండాలు' : 'संग्रहित कलाकृतियां'}
                </h3>
                {summary.unlocked_artifacts && summary.unlocked_artifacts.length > 0 ? (
                  <div className="space-y-2.5">
                    {summary.unlocked_artifacts.map((art) => {
                      const rk = art.rarity.toLowerCase()
                      const artImg = getArtifactImage(art.icon_url)
                      return (
                        <Link
                          key={art.id}
                          to={`/artifacts/${art.id}`}
                          className="heritage-card p-3 hover:border-gold-400/60 transition-all hover:shadow-elevated flex items-center gap-3 group"
                        >
                          {artImg ? (
                            <div className="w-12 h-12 rounded-lg overflow-hidden border border-gold/40 shadow-sm flex-shrink-0 bg-royal-navy/90">
                              <img
                                src={artImg.src}
                                alt={artImg.alt}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          ) : (
                            <Gem className={`w-5 h-5 flex-shrink-0 ${
                              rk === 'legendary' ? 'text-amber-500' :
                              rk === 'epic' ? 'text-purple-500' :
                              rk === 'rare' ? 'text-blue-500' : 'text-stone-400'
                            }`} />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-royal-indigo group-hover:text-gold-dark transition-colors truncate">
                              {t(art.translations, lang, 'name', art.name)}
                            </p>
                            {art.era && (
                              <p className="text-xs text-royal-indigo/55 truncate">
                                {t(art.translations, lang, 'era', art.era)}
                              </p>
                            )}
                          </div>
                          <span className={`${rarityClass(art.rarity)} flex-shrink-0`}>
                            {art.rarity}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                ) : (
                  <div className="heritage-card p-6 text-center text-royal-indigo/35 py-8">
                    <Gem className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">
                      {lang === 'en' ? 'No artifacts collected yet — complete quests to earn relics!' : lang === 'te' ? 'ఇంకా కళాఖండాలు సేకరించలేదు' : 'अभी तक कोई कलाकृति नहीं'}
                    </p>
                  </div>
                )}
              </div>

              {/* Quest Log */}
              <div>
                <h3 className="font-display text-xl text-royal-indigo mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-gold-500" />
                  {lang === 'en' ? 'Quest Log' : lang === 'te' ? 'క్వెస్ట్ లాగ్' : 'खोज लॉग'}
                </h3>
                {detail?.progress && detail.progress.length > 0 ? (
                  <div className="space-y-2.5">
                    {detail.progress.map((p) => (
                      <div key={p.id} className="heritage-card p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            {p.quest ? (
                              <Link
                                to={`/realms/${p.quest.realm_id}`}
                                className="text-sm font-semibold text-royal-indigo hover:text-gold-600 transition-colors leading-tight block"
                              >
                                {t(p.quest.translations, lang, 'title', p.quest.title)}
                              </Link>
                            ) : (
                              <p className="text-sm font-semibold text-royal-indigo leading-tight">
                                {`Quest #${p.quest_id}`}
                              </p>
                            )}
                            {p.notes && (
                              <p className="text-xs text-royal-indigo/45 mt-1 line-clamp-2">{p.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              p.status === 'COMPLETED' ? 'bg-green-100 text-green-700 border border-green-300' :
                              p.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                              'bg-stone-100 text-stone-500 border border-stone-200'
                            }`}>
                              {p.status.replace(/_/g, ' ').toLowerCase()}
                            </span>
                            {p.score > 0 && (
                              <span className="text-xs text-gold-600 flex items-center gap-0.5">
                                <Zap className="w-3 h-3" />{p.score} pts
                              </span>
                            )}
                            <div className="flex items-center gap-1.5">
                              <Link
                                to={`/quests/${p.quest_id}/play`}
                                className="inline-flex items-center gap-1 text-xs text-white bg-royal-indigo border border-royal-indigo rounded-lg px-2 py-0.5 hover:bg-royal-indigo/80 transition-colors"
                              >
                                <Gamepad2 className="w-3 h-3" />
                                {lang === 'te' ? 'ఆడు' : lang === 'hi' ? 'खेलें' : 'Play'}
                              </Link>
                              {p.status !== 'COMPLETED' && (
                                <button
                                  disabled={completeMutation.isPending}
                                  onClick={() => completeMutation.mutate(p.quest_id)}
                                  className="inline-flex items-center gap-1 text-xs text-green-700 border border-green-300 rounded-lg px-2 py-0.5 hover:bg-green-50 transition-colors disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  {lang === 'te' ? 'పూర్తి' : lang === 'hi' ? 'पूर्ण' : 'Complete'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="heritage-card p-6 text-center text-royal-indigo/35 py-8">
                    <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">
                      {lang === 'en' ? 'No quests started yet — explore the World Expedition map!' : lang === 'te' ? 'ఇంకా క్వెస్ట్లు ప్రారంభించలేదు' : 'अभी तक कोई खोज शुरू नहीं'}
                    </p>
                    <Link to="/" className="mt-3 inline-block heritage-btn-gold text-xs py-1.5 px-3">
                      {lang === 'en' ? 'Explore Map →' : lang === 'te' ? 'మ్యాప్ అన్వేషించు →' : 'मानचित्र देखें →'}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon, value, label, accent }: { icon: ReactNode; value: number; label: string; accent: string }) {
  const accentMap: Record<string, string> = {
    gold: 'from-gold-400/10 to-gold-400/5 border-gold-400/30',
    indigo: 'from-royal-indigo/10 to-royal-indigo/5 border-royal-indigo/20',
    purple: 'from-purple-400/10 to-purple-400/5 border-purple-300/30',
    amber: 'from-amber-400/10 to-amber-400/5 border-amber-300/30',
  }
  const bg = accentMap[accent] ?? accentMap.gold

  return (
    <div className={`heritage-card p-5 bg-gradient-to-br ${bg} text-center`}>
      <div className="flex items-center justify-center mb-2">{icon}</div>
      <div className="font-display text-3xl font-bold text-royal-indigo">{value}</div>
      <div className="text-xs text-royal-indigo/50 mt-1 leading-tight">{label}</div>
    </div>
  )
}
