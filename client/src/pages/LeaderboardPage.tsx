import { type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Trophy, Zap, Sparkles, BookOpen, Gem, Star } from 'lucide-react'
import { fetchLeaderboard } from '../api'
import { useLangStore, useExplorerStore } from '../store'
import { fmtXP, tierColor } from '../utils'
import type { LeaderboardEntry } from '../types'

const STATE_FLAGS: Record<string, string> = {
  'Andhra Pradesh': '🛕', 'Telangana': '🌿', 'Tamil Nadu': '🏺',
  'Karnataka': '🌊', 'Kerala': '🌴', 'Maharashtra': '🦁',
  'Rajasthan': '🏰', 'Bihar': '🧘', 'Odisha': '🎨',
  'Assam': '🌺', 'Delhi': '🕌', 'Gujarat': '🦚', 'West Bengal': '🐯',
}

const RANK_MEDALS = ['🥇', '🥈', '🥉']

const PODIUM_STYLES: { card: string; badge: string; size: string }[] = [
  { card: 'bg-gradient-to-br from-amber-50 to-parchment border-amber-400/60 shadow-gold-glow', badge: 'bg-amber-400 text-amber-900', size: 'text-5xl' },
  { card: 'bg-gradient-to-br from-slate-50 to-parchment border-slate-300/60', badge: 'bg-slate-400 text-slate-900', size: 'text-4xl' },
  { card: 'bg-gradient-to-br from-orange-50 to-parchment border-orange-400/40', badge: 'bg-orange-400 text-orange-900', size: 'text-3xl' },
]

export default function LeaderboardPage() {
  const { lang } = useLangStore()
  const { activeExplorerId } = useExplorerStore()

  const { data: entries = [], isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['leaderboard'],
    queryFn: fetchLeaderboard,
  })

  const top3 = entries.slice(0, 3)
  const rest = entries.slice(3)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-royal-indigo/60 font-display">Loading Hall of Explorers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-transparent text-royal-indigo">
      {/* Royal Banner Header */}
      <div className="bg-gradient-to-r from-royal-indigo/8 via-transparent to-gold-400/8 border-b border-gold-400/20 py-10 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-gold-400/15 border border-gold-400/40 rounded-full px-4 py-1.5 text-gold-700 text-xs font-semibold uppercase tracking-widest mb-4">
            <Trophy className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Rankings' : lang === 'te' ? 'ర్యాంకింగులు' : 'रैंकिंग'}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-indigo mb-3">
            {lang === 'en' ? '🏛 Hall of Explorers' : lang === 'te' ? '🏛 అన్వేషకుల మందిరం' : '🏛 अन्वेषकों का भवन'}
          </h1>
          <p className="text-royal-indigo/55 text-base max-w-lg mx-auto">
            {lang === 'en'
              ? 'The mightiest heritage explorers of the subcontinent, ranked by XP earned and Smriti Shards collected.'
              : lang === 'te'
              ? 'ఉపఖండంలోని అత్యుత్తమ వారసత్వ అన్వేషకులు XP మరియు స్మృతి శకలాల ద్వారా ర్యాంక్ చేయబడ్డారు.'
              : 'उपमहाद्वीप के महानतम विरासत अन्वेषक, XP और स्मृति कणों द्वारा रैंक किए गए।'}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {entries.length === 0 ? (
          <div className="text-center py-20">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-royal-indigo/20" />
            <p className="font-display text-xl text-royal-indigo/40">
              {lang === 'en' ? 'No explorers yet — be the first to claim glory!' : lang === 'te' ? 'ఇంకా అన్వేషకులు లేరు — మొదటివాడు అవ్వండి!' : 'अभी तक कोई अन्वेषक नहीं — पहले बनें!'}
            </p>
            <Link to="/" className="mt-4 inline-block heritage-btn-gold text-sm py-2 px-5">
              {lang === 'en' ? 'Begin Your Expedition →' : lang === 'te' ? 'మీ యాత్ర ప్రారంభించండి →' : 'अपना अभियान शुरू करें →'}
            </Link>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {top3.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
                {top3.map((entry, i) => {
                  const style = PODIUM_STYLES[i]
                  const lv = Math.floor((entry.xp ?? 0) / 500) + 1
                  const isActive = entry.id === activeExplorerId

                  return (
                    <div
                      key={entry.id}
                      className={`heritage-card p-6 text-center border-2 ${style.card} ${isActive ? 'ring-2 ring-gold-400 ring-offset-2 ring-offset-parchment' : ''}`}
                    >
                      {/* Rank Medal */}
                      <div className={`text-5xl mb-3 ${i === 0 ? 'scale-110' : ''}`}>
                        {RANK_MEDALS[i]}
                      </div>

                      {/* Avatar */}
                      <div className="text-4xl mb-2">
                        {STATE_FLAGS[entry.home_state ?? ''] ?? '🧭'}
                      </div>

                      {/* Name */}
                      <h3 className="font-display text-lg font-bold text-royal-indigo leading-tight">
                        {entry.name}
                      </h3>
                      {isActive && (
                        <span className="inline-block text-xs bg-gold-400/20 text-gold-700 border border-gold-400/40 rounded-full px-2 py-0.5 mt-1">
                          {lang === 'en' ? 'You' : lang === 'te' ? 'మీరు' : 'आप'}
                        </span>
                      )}
                      <p className="text-xs text-royal-indigo/45 italic mt-0.5 truncate">{entry.title}</p>

                      {/* Level Badge */}
                      <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-bold ${style.badge}`}>
                        <Star className="w-3 h-3" />Lv.{lv}
                      </div>

                      {/* Stats */}
                      <div className="mt-4 space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-royal-indigo/50 text-xs flex items-center gap-1"><Zap className="w-3 h-3 text-gold-500" />XP</span>
                          <span className="font-bold text-royal-indigo">{fmtXP(entry.xp)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-royal-indigo/50 text-xs flex items-center gap-1"><Sparkles className="w-3 h-3 text-amber-500" />{lang === 'en' ? 'Shards' : lang === 'te' ? 'శకలాలు' : 'कण'}</span>
                          <span className="font-bold text-royal-indigo">{entry.smriti_shards ?? 0}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-royal-indigo/50 text-xs flex items-center gap-1"><BookOpen className="w-3 h-3 text-royal-indigo/60" />{lang === 'en' ? 'Quests' : lang === 'te' ? 'క్వెస్ట్లు' : 'खोजें'}</span>
                          <span className="font-bold text-royal-indigo">{entry.quests_completed ?? 0}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-royal-indigo/50 text-xs flex items-center gap-1"><Gem className="w-3 h-3 text-purple-500" />{lang === 'en' ? 'Artifacts' : lang === 'te' ? 'కళాఖండాలు' : 'कलाकृतियां'}</span>
                          <span className="font-bold text-royal-indigo">{entry.artifacts_unlocked ?? 0}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Remaining Rankings Table */}
            {rest.length > 0 && (
              <div className="heritage-card overflow-hidden p-0">
                <div className="bg-gradient-to-r from-royal-indigo/8 to-transparent border-b border-gold-400/20 px-5 py-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-gold-500" />
                  <h2 className="font-display text-lg font-semibold text-royal-indigo">
                    {lang === 'en' ? 'Full Rankings' : lang === 'te' ? 'పూర్తి ర్యాంకింగులు' : 'पूर्ण रैंकिंग'}
                  </h2>
                </div>
                <div className="divide-y divide-gold-400/10">
                  {rest.map((entry, i) => {
                    const rank = i + 4
                    const lv = Math.floor((entry.xp ?? 0) / 500) + 1
                    const isActive = entry.id === activeExplorerId

                    return (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-4 px-5 py-3.5 transition-all hover:bg-gold-400/5 ${
                          isActive ? 'bg-gold-400/8 border-l-2 border-gold-400' : ''
                        }`}
                      >
                        {/* Rank */}
                        <div className="w-10 text-center flex-shrink-0 font-bold text-royal-indigo/40 text-lg">
                          #{rank}
                        </div>

                        {/* Avatar */}
                        <div className="text-2xl flex-shrink-0">
                          {STATE_FLAGS[entry.home_state ?? ''] ?? '🧭'}
                        </div>

                        {/* Name + Title */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-display text-base font-bold ${isActive ? 'text-gold-700' : 'text-royal-indigo'}`}>
                              {entry.name}
                            </span>
                            {isActive && (
                              <span className="text-xs bg-gold-400/15 text-gold-700 border border-gold-400/30 px-1.5 py-0.5 rounded-full">
                                {lang === 'en' ? 'You' : lang === 'te' ? 'మీరు' : 'आप'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-royal-indigo/40 italic truncate">{entry.title}</p>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <Stat icon={<Zap className="w-3 h-3 text-gold-500" />} value={fmtXP(entry.xp)} label="XP" />
                          <Stat icon={<Sparkles className="w-3 h-3 text-amber-500" />} value={String(entry.smriti_shards ?? 0)} label={lang === 'en' ? 'Shards' : lang === 'te' ? 'శకలాలు' : 'कण'} />
                          <Stat icon={<BookOpen className="w-3 h-3 text-royal-indigo/50" />} value={String(entry.quests_completed ?? 0)} label={lang === 'en' ? 'Quests' : lang === 'te' ? 'క్వెస్ట్లు' : 'खोजें'} />
                          <div className="text-center hidden sm:block">
                            <div className={`${tierColor(entry.xp)} text-xs font-bold px-2 py-0.5 rounded-full border`}>
                              Lv.{lv}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs text-royal-indigo/35">
              <div className="flex items-center gap-1"><Zap className="w-3 h-3 text-gold-500" /> XP Earned</div>
              <div className="flex items-center gap-1"><Sparkles className="w-3 h-3 text-amber-500" /> Smriti Shards</div>
              <div className="flex items-center gap-1"><BookOpen className="w-3 h-3 text-royal-indigo/40" /> Quests</div>
              <div className="flex items-center gap-1"><Gem className="w-3 h-3 text-purple-500" /> Artifacts</div>
              <div className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-500" /> Level</div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-0.5 text-royal-indigo text-sm font-bold font-display">
        {icon}{value}
      </div>
      <div className="text-xs text-royal-indigo/35">{label}</div>
    </div>
  )
}
