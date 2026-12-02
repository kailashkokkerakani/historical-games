import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Star, Zap, Map, Trophy, CheckCircle2, PlayCircle, Gem, Gamepad2, Video, BookOpen, HelpCircle, ExternalLink } from 'lucide-react'
import { fetchRealm, fetchArtifacts, fetchProgress, createProgress, completeQuest } from '../api'
import { useLangStore, useExplorerStore } from '../store'
import { t, REALM_COLORS, tierColor, rarityClass, diffClass } from '../utils'
import { REALM_GUIDES } from '../data/realmGuides'
import { getArtifactImage } from '../data/artifactImages'
import type { Artifact, ExplorerProgress } from '../types'

export default function RealmDetail() {
  const { id } = useParams<{ id: string }>()
  const realmId = Number(id)
  const { lang } = useLangStore()
  const { activeExplorerId } = useExplorerStore()
  const queryClient = useQueryClient()

  const { data: realm, isLoading, isError } = useQuery({
    queryKey: ['realm', realmId],
    queryFn: () => fetchRealm(realmId),
    enabled: !!id,
  })

  const { data: realmArtifacts = [] } = useQuery<Artifact[]>({
    queryKey: ['artifacts', { realm_id: realmId }],
    queryFn: () => fetchArtifacts({ realm_id: realmId }),
    enabled: !!id,
  })

  const { data: progressList = [] } = useQuery<ExplorerProgress[]>({
    queryKey: ['progress', activeExplorerId],
    queryFn: () => fetchProgress({ explorer_id: activeExplorerId }),
    enabled: !!activeExplorerId,
  })

  const startQuestMutation = useMutation({
    mutationFn: (questId: number) =>
      createProgress({ explorer_id: activeExplorerId, quest_id: questId, status: 'IN_PROGRESS' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
    },
  })

  const completeQuestMutation = useMutation({
    mutationFn: (questId: number) =>
      completeQuest(questId, { explorer_id: activeExplorerId, score: 95, notes: 'Completed from Realm view.' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', activeExplorerId] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
    },
  })

  if (isLoading) return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="animate-pulse bg-sandstone/60 h-16 rounded-2xl" />
      ))}
    </div>
  )

  if (isError || !realm) return (
    <div className="p-6 text-red-500 text-center font-display text-xl">Realm not found.</div>
  )

  const idx = Math.max(0, realm.order_index - 1)
  const color = REALM_COLORS[idx % REALM_COLORS.length]
  const realmName = t(realm.translations, lang, 'name', realm.name)
  const realmDesc = t(realm.translations, lang, 'description', realm.description)
  const realmTheme = t(realm.translations, lang, 'theme', realm.theme)
  const realmRegion = t(realm.translations, lang, 'region', realm.region ?? '')

  const progressByQuest = new globalThis.Map<number, ExplorerProgress>(
    progressList.map((p) => [p.quest_id, p])
  )
  const guide = REALM_GUIDES[realmId]

  return (
    <div className="relative min-h-screen bg-transparent text-royal-indigo overflow-hidden">
      {/* Dedicated Full-Page Realm Cultural Backdrop (Replaces Global Background Only When Viewing This Realm) */}
      {guide && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1C140E]">
          <img
            src={guide.imageUrl}
            alt={guide.imageCaption}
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

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        {/* Back Link */}
        <Link to="/" className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 text-sm mb-6 group font-medium transition-colors">
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          {lang === 'te' ? 'మ్యాప్‌కు తిరిగి వెళ్ళు' : lang === 'hi' ? 'मानचित्र पर वापस' : 'Back to World Expedition'}
        </Link>

        {/* Hero Banner */}
        <div className="relative heritage-card p-7 mb-8 overflow-hidden border-2 border-gold-400/30 shadow-royal-gold">
          {/* Blurred historical background image */}
          {guide && (
            <>
              <img
                src={guide.imageUrl}
                alt={guide.imageCaption}
                className="absolute inset-0 w-full h-full object-cover blur-[2px] scale-105 opacity-45 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-parchment/80 via-parchment/65 to-parchment/45 pointer-events-none" />
            </>
          )}
          {/* Decorative orb */}
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl opacity-15" style={{ background: color.pin }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-3xl opacity-10" style={{ background: color.accent }} />

          <div className="relative z-10">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 rounded-full flex-shrink-0 ring-4 ring-white/40 shadow-lg"
                style={{ background: color.pin, boxShadow: `0 0 24px ${color.pin}55` }} />
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold border ${tierColor(realm.difficulty_tier)}`}>
                    {realm.difficulty_tier}
                  </span>
                  <span className="text-xs text-royal-indigo/50 bg-white/50 border border-gold-400/20 rounded-full px-2 py-0.5">
                    Realm {realm.order_index}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl text-royal-indigo font-bold">{realmName}</h1>
                <p className="text-gold-600 font-semibold mt-0.5">{realmTheme}</p>
                {(realmRegion || realm.era) && (
                  <p className="text-royal-indigo/50 text-sm mt-1 flex items-center gap-1">
                    <Map size={12} />
                    {realmRegion}{realm.era ? ` · ${realm.era}` : ''}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-5 text-royal-indigo/75 leading-relaxed max-w-3xl text-base">{realmDesc}</p>

            <div className="flex gap-5 mt-5 text-sm">
              <div className="flex items-center gap-1.5 bg-white/50 border border-gold-400/20 rounded-full px-3 py-1 text-royal-indigo/70">
                <Trophy size={13} className="text-gold-500" />
                <span>{realm.quests.length} {lang === 'te' ? 'క్వెస్ట్లు' : lang === 'hi' ? 'अभियान' : 'Quests'}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/50 border border-gold-400/20 rounded-full px-3 py-1 text-royal-indigo/70">
                <Star size={13} className="text-amber-500" />
                <span>{realmArtifacts.length} {lang === 'te' ? 'కళాఖండాలు' : lang === 'hi' ? 'कलाकृतियां' : 'Artifacts'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* History & Cultural Context + YouTube Documentaries */}
        {guide && (
          <div className="heritage-card p-6 mb-8 border border-gold-400/35 bg-gradient-to-br from-white/75 to-sandstone-50/70">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-xl text-royal-indigo font-semibold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-gold-500" />
                History &amp; Cultural Context
              </h2>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-royal-indigo/8 text-royal-indigo border border-royal-indigo/15">
                {guide.eraSummary}
              </span>
            </div>
            <p className="text-sm text-royal-indigo/75 leading-relaxed mb-5">
              {guide.culturalContext}
            </p>

            <div className="flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider text-royal-indigo/70">
              <Video className="w-4 h-4 text-red-600" />
              <span>Watch on YouTube to Understand the History &amp; Culture</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {guide.videos.map((v, i) => (
                <a
                  key={i}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-3.5 rounded-xl bg-parchment border border-gold-400/30 hover:border-red-400/60 hover:shadow-parchment transition-all flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" /> {v.channel}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-royal-indigo/40 group-hover:text-red-600 flex-shrink-0" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-royal-indigo mt-1 group-hover:text-gold-700 transition-colors">
                      {v.title}
                    </h3>
                    <p className="text-xs text-royal-indigo/60 mt-1 leading-relaxed">{v.topic}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-red-600 group-hover:underline">
                    Watch Documentary →
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Quests Section */}
        <h2 className="font-display text-2xl text-royal-indigo font-semibold mb-4 flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-gold-500" />
          {lang === 'te' ? 'క్వెస్ట్లు' : lang === 'hi' ? 'अभियान' : 'Heritage Quests'}
        </h2>
        <div className="space-y-4 mb-10">
          {realm.quests.map((q) => {
            const qTitle = t(q.translations, lang, 'title', q.title)
            const qDesc  = t(q.translations, lang, 'description', q.description)
            const qObj   = t(q.translations, lang, 'objectives', q.objectives ?? '')
            const prog   = progressByQuest.get(q.id)
            const isBusy = startQuestMutation.isPending || completeQuestMutation.isPending
            const tutorial = guide?.tutorials[q.order_index]

            return (
              <div key={q.id} className="heritage-card p-5 hover:border-gold-400/50 transition-all hover:shadow-parchment">
                <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <span className={diffClass(q.difficulty)}>{q.difficulty}</span>
                      <span className="text-gold-600 text-xs font-bold flex items-center gap-1 bg-gold-400/10 border border-gold-400/20 rounded-full px-2 py-0.5">
                        <Zap size={11} />{q.xp_reward} XP
                      </span>
                      {tutorial && (
                        <span className="text-xs font-bold flex items-center gap-1 bg-royal-indigo text-parchment rounded-full px-2.5 py-0.5 border border-gold/40">
                          <Gamepad2 size={11} className="text-gold" /> {tutorial.gameName}
                        </span>
                      )}
                      {prog && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          prog.status === 'COMPLETED' ? 'bg-green-100 text-green-700 border border-green-300' :
                          prog.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                          'bg-stone-100 text-stone-500 border border-stone-200'
                        }`}>
                          {prog.status.replace('_', ' ').toLowerCase()}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg text-royal-indigo font-semibold">{qTitle}</h3>
                    <p className="text-royal-indigo/60 text-sm mt-1 leading-relaxed">{qDesc}</p>
                    {qObj && (
                      <div className="mt-3 space-y-1">
                        {qObj.split('\n').map((line, i) => (
                          <p key={i} className="text-xs text-royal-indigo/50 flex gap-2">
                            <span className="text-gold-500 flex-shrink-0">◆</span>{line.replace(/^\d+\.\s*/, '')}
                          </p>
                        ))}
                      </div>
                    )}
                    {tutorial && (
                      <div className="mt-3 p-3 rounded-xl bg-sandstone-50 border border-gold-400/25">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-royal-indigo mb-1">
                          <HelpCircle className="w-3.5 h-3.5 text-gold-600" />
                          <span>How to Play — {tutorial.gameName}</span>
                        </div>
                        <p className="text-xs text-royal-indigo/70 mb-1.5">
                          <strong>Goal:</strong> {tutorial.goal}
                        </p>
                        <ol className="list-decimal list-inside space-y-0.5 text-xs text-royal-indigo/65">
                          {tutorial.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end gap-3 flex-shrink-0">
                    {q.reward_artifact && (
                      <div className="md:text-right">
                        <p className="text-xs text-royal-indigo/40 mb-1">
                          {lang === 'te' ? 'బహుమతి' : lang === 'hi' ? 'पुरस्कार' : 'Reward'}
                        </p>
                        <Link
                          to={`/artifacts/${q.reward_artifact.id}`}
                          className={`${rarityClass(q.reward_artifact.rarity)} hover:scale-105 transition-transform cursor-pointer`}
                        >
                          {t(q.reward_artifact.translations, lang, 'name', q.reward_artifact.name)}
                        </Link>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/quests/${q.id}/play`}
                        className="heritage-btn-gold py-1.5 px-3 text-xs flex items-center gap-1"
                      >
                        <Gamepad2 size={14} />
                        {prog?.status === 'COMPLETED'
                          ? (lang === 'te' ? 'మళ్ళీ ఆడు' : lang === 'hi' ? 'फिर खेलें' : 'Replay Trial')
                          : (lang === 'te' ? 'ఆడు' : lang === 'hi' ? 'खेलें' : 'Play Trial')}
                      </Link>
                      {!prog && activeExplorerId && (
                        <button
                          disabled={isBusy}
                          onClick={() => startQuestMutation.mutate(q.id)}
                          className="heritage-btn-ghost py-1.5 px-3 text-xs flex items-center gap-1 disabled:opacity-50"
                        >
                          <PlayCircle size={14} />
                          {lang === 'te' ? 'ప్రారంభించు' : lang === 'hi' ? 'शुरू करें' : 'Begin'}
                        </button>
                      )}
                      {prog && prog.status !== 'COMPLETED' && (
                        <button
                          disabled={isBusy}
                          onClick={() => completeQuestMutation.mutate(q.id)}
                          className="text-xs text-green-700 border border-green-300 bg-green-50 rounded-lg px-3 py-1.5 flex items-center gap-1 hover:bg-green-100 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle2 size={14} />
                          {lang === 'te' ? 'పూర్తి చేయి' : lang === 'hi' ? 'पूरा करें' : 'Complete'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Realm Artifacts */}
        {realmArtifacts.length > 0 && (
          <>
            <h2 className="font-display text-2xl text-royal-indigo font-semibold mb-4 flex items-center gap-2">
              <Gem className="w-6 h-6 text-gold-500" />
              {lang === 'te' ? 'రాజ్య కళాఖండాలు' : lang === 'hi' ? 'राज्य की कलाकृतियां' : 'Realm Artifacts'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {realmArtifacts.map((art) => {
                const rk = art.rarity.toLowerCase()
                const artImg = getArtifactImage(art.icon_url)
                return (
                  <Link
                    key={art.id}
                    to={`/artifacts/${art.id}`}
                    className="heritage-card p-3.5 hover:border-gold-400/60 transition-all hover:shadow-elevated flex items-center gap-3.5 group"
                  >
                    {artImg ? (
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-gold/40 shadow-sm flex-shrink-0 bg-royal-navy/90">
                        <img
                          src={artImg.src}
                          alt={artImg.alt}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <Gem className={`w-6 h-6 mt-0.5 flex-shrink-0 ${
                        rk === 'legendary' ? 'text-amber-500' :
                        rk === 'epic' ? 'text-purple-500' :
                        rk === 'rare' ? 'text-blue-500' : 'text-stone-400'
                      }`} />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-royal-indigo group-hover:text-gold-dark transition-colors text-sm truncate">
                        {t(art.translations, lang, 'name', art.name)}
                      </p>
                      {art.era && (
                        <p className="text-xs text-royal-indigo/55 mt-0.5 truncate">
                          {t(art.translations, lang, 'era', art.era)}
                        </p>
                      )}
                      <span className={`${rarityClass(art.rarity)} mt-1.5 inline-block`}>{art.rarity}</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
