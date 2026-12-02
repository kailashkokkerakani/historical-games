import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search, Filter, Gem, Sparkles } from 'lucide-react'
import { fetchArtifacts, fetchRealms } from '../api'
import { useLangStore } from '../store'
import { t, rarityClass } from '../utils'
import { getArtifactImage } from '../data/artifactImages'
import type { Artifact, Language, Realm } from '../types'

const MUSEUM_INTRO: Record<Language, { title: string; subtitle: string; desc: string; countLabel: string }> = {
  en: {
    title: 'Artifact Vault',
    subtitle: 'Relics of the Subcontinent',
    desc: 'Explore legendary artifacts preserved across ancient Indian civilizations — from Vedic alloys and Harappan seals to medieval astrolabes and sacred scrolls.',
    countLabel: 'relics catalogued',
  },
  te: {
    title: 'కళాఖండ భాండాగారం',
    subtitle: 'భారత ఉపఖండ ప్రాచీన సంపద',
    desc: 'దక్కన్ కంచు ప్రతిమల నుండి వేదయుగపు ఖగోళ శాస్త్రాల వరకు అమూల్యమైన పురాతన కళాఖండాల సంకలనం.',
    countLabel: 'కళాఖండాలు ఉన్నాయి',
  },
  hi: {
    title: 'कलाकृति तिजोरी',
    subtitle: 'भारतीय उपमहाद्वीप के दुर्लभ खजाने',
    desc: 'हड़प्पा की मुहरों से लेकर सूर्य मंदिर के खगोलीय यंत्रों तक प्राचीन भारतीय सभ्यताओं की पौराणिक कलाकृतियों का अन्वेषण करें।',
    countLabel: 'कलाकृतियाँ सूचीबद्ध',
  },
}

const RARITY_OPTIONS = ['all', 'Common', 'Rare', 'Epic', 'Legendary'] as const

const RARITY_LABELS: Record<string, Record<Language, string>> = {
  all: { en: 'All', te: 'అన్నీ', hi: 'सभी' },
  Common: { en: 'Common', te: 'సాధారణ', hi: 'सामान्य' },
  Rare: { en: 'Rare', te: 'అరుదైన', hi: 'दुर्लभ' },
  Epic: { en: 'Epic', te: 'మహాకావ్య', hi: 'महाकाव्य' },
  Legendary: { en: 'Legendary', te: 'పురాణ', hi: 'पौराणिक' },
}

export default function MuseumPage() {
  const { lang } = useLangStore()
  const [search, setSearch] = useState('')
  const [realmFilter, setRealmFilter] = useState<number | 'all'>('all')
  const [rarityFilter, setRarityFilter] = useState<string>('all')

  const { data: artifacts = [], isLoading: artLoading, isError } = useQuery<Artifact[]>({
    queryKey: ['artifacts'],
    queryFn: () => fetchArtifacts(),
  })
  const { data: realms = [] } = useQuery<Realm[]>({
    queryKey: ['realms'],
    queryFn: fetchRealms,
  })

  const intro = MUSEUM_INTRO[lang] ?? MUSEUM_INTRO.en

  const filtered = artifacts.filter((a) => {
    const name = t(a.translations, lang, 'name', a.name).toLowerCase()
    const desc = t(a.translations, lang, 'description', a.description).toLowerCase()
    const q = search.toLowerCase()
    const matchSearch = !q || name.includes(q) || desc.includes(q)
    const matchRealm = realmFilter === 'all' || a.realm_id === realmFilter
    const matchRarity = rarityFilter === 'all' || a.rarity.toLowerCase() === rarityFilter.toLowerCase()
    return matchSearch && matchRealm && matchRarity
  })

  const realmName = (id: number | null) => {
    if (!id) return lang === 'te' ? 'భారత్' : lang === 'hi' ? 'भारत' : 'Heritage Subcontinent'
    const r = realms.find((item) => item.id === id)
    if (!r) return `Realm ${id}`
    return t(r.translations, lang, 'name', r.name)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Royal Vault Header — harmonized with the Jaisalmer Sandstone heritage backdrop */}
      <div className="p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-[#5C2E14] via-[#7E431E] to-[#9B5928] border border-[#E3B46F]/65 shadow-elevated relative overflow-hidden text-center">
        <img
          src="/bg-heritage.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-soft-light pointer-events-none"
        />
        <div className="absolute -top-12 -right-12 w-72 h-72 bg-[#F5CC7A]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-[#D98A3C]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF5DF]/15 text-[#FDE3A7] border border-[#E8BE76]/55 text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#FDE3A7]" />
            <span>HeritagePlay Artifact Vault</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#FFF8EB] drop-shadow-sm">
            {intro.title}
          </h1>
          <p className="font-serif italic text-base text-[#FDE3A7] font-medium">
            {intro.subtitle}
          </p>
          <p className="text-sm text-[#FCEFD8]/90 leading-relaxed">
            {intro.desc}
          </p>
          <div className="text-xs font-bold uppercase tracking-wider text-[#F9D997]/90 pt-1">
            {filtered.length} {intro.countLabel}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between p-4 rounded-xl bg-parchment-light/95 backdrop-blur-md border border-gold/40 shadow-parchment">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-royal-indigo/40" />
          <input
            type="text"
            placeholder={lang === 'en' ? 'Search relics & lore…' : lang === 'te' ? 'కళాఖండాలను శోధించండి…' : 'कलाकृतियाँ व इतिहास खोजें…'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-sandstone-50 border border-gold/30 rounded-lg text-sm text-royal-indigo placeholder-royal-indigo/40 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
          />
        </div>

        {/* Territory Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gold flex-shrink-0" />
          <select
            value={realmFilter}
            onChange={(e) => setRealmFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-sandstone-50 border border-gold/30 rounded-lg px-3 py-2 text-xs font-semibold text-royal-indigo focus:outline-none focus:border-gold"
          >
            <option value="all">{lang === 'en' ? 'All Territories' : lang === 'te' ? 'అన్ని రాజ్యాలు' : 'सभी क्षेत्र'}</option>
            {realms.map((r) => (
              <option key={r.id} value={r.id}>{t(r.translations, lang, 'name', r.name)}</option>
            ))}
          </select>
        </div>

        {/* Rarity Buttons */}
        <div className="flex gap-1.5 flex-wrap">
          {RARITY_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRarityFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                rarityFilter === r
                  ? 'bg-royal-indigo text-parchment shadow-sm border border-gold'
                  : 'bg-sandstone-50 text-royal-indigo/70 hover:bg-sandstone-100 border border-gold/25'
              }`}
            >
              {RARITY_LABELS[r]?.[lang] ?? r}
            </button>
          ))}
        </div>
      </div>

      {/* Artifacts Grid */}
      {isError ? (
        <div className="text-center py-20 text-red-600 font-semibold">Failed to load artifact vault.</div>
      ) : artLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="heritage-card skeleton h-72" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-royal-indigo/50">
          <Gem className="w-12 h-12 mx-auto mb-3 opacity-30 text-gold" />
          <p className="font-display font-semibold text-lg text-royal-indigo">
            {lang === 'te' ? 'కళాఖండాలు కనుగొనబడలేదు' : lang === 'hi' ? 'कोई कलाकृति नहीं मिली' : 'No artifacts found matching this filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((artifact) => (
            <ArtifactCard key={artifact.id} artifact={artifact} lang={lang} realmName={realmName(artifact.realm_id)} />
          ))}
        </div>
      )}
    </div>
  )
}

function ArtifactCard({ artifact, lang, realmName }: { artifact: Artifact; lang: Language; realmName: string }) {
  const name = t(artifact.translations, lang, 'name', artifact.name)
  const lore = t(artifact.translations, lang, 'lore', artifact.lore ?? artifact.description ?? '')
  const power = t(artifact.translations, lang, 'power_attribute', artifact.power_attribute ?? '')
  const era = t(artifact.translations, lang, 'era', artifact.era ?? '')
  const origin = t(artifact.translations, lang, 'origin_region', artifact.origin_region ?? '')
  const rarityKey = artifact.rarity.toLowerCase()
  const artImage = getArtifactImage(artifact.icon_url)

  return (
    <Link to={`/artifacts/${artifact.id}`} className="block group h-full">
      <div className="heritage-card overflow-hidden h-full flex flex-col justify-between hover:-translate-y-1.5 hover:border-gold transition-all duration-300">
        <div>
          {/* Historical & Cultural Artifact Image Showcase */}
          <div className="relative h-48 w-full overflow-hidden bg-royal-navy/90 border-b border-gold/35">
            {artImage ? (
              <img
                src={artImage.src}
                alt={artImage.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${
                rarityKey === 'legendary'
                  ? 'bg-gradient-to-br from-gold/25 via-sandstone-100 to-gold/20'
                  : rarityKey === 'epic'
                  ? 'bg-gradient-to-br from-purple-100 via-sandstone-100 to-purple-50'
                  : 'bg-sandstone-100'
              }`}>
                <Gem className="w-10 h-10 text-gold-dark" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-royal-navy/70 via-royal-navy/20 to-transparent pointer-events-none" />

            {/* Overlaid Top Metadata Badges */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              <span className={`${rarityClass(artifact.rarity)} shadow-md backdrop-blur-sm`}>
                {RARITY_LABELS[artifact.rarity]?.[lang] ?? artifact.rarity}
              </span>
              <span
                className="text-[11px] font-semibold text-parchment bg-royal-navy/80 backdrop-blur-sm border border-gold/40 rounded-md px-2 py-0.5 truncate max-w-[145px] shadow-sm"
                title={realmName}
              >
                {realmName}
              </span>
            </div>
          </div>

          {/* Title & Lore */}
          <div className="p-5 pb-0 space-y-1.5">
            <h3 className="font-display font-bold text-lg text-royal-indigo group-hover:text-gold-dark transition-colors leading-snug">
              {name}
            </h3>
            {(era || origin) && (
              <p className="text-[11px] font-semibold text-gold-dark truncate">
                {era}{era && origin ? ' · ' : ''}{origin}
              </p>
            )}
            {lore && (
              <p className="text-xs text-royal-indigo/75 line-clamp-3 leading-relaxed font-serif italic pt-1">
                "{lore}"
              </p>
            )}
          </div>
        </div>

        {/* Power attribute badge footer */}
        {power && (
          <div className="mx-5 mb-5 mt-4 pt-3 border-t border-gold/25">
            <span className="text-[11px] font-bold text-royal-indigo flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span className="truncate">{power}</span>
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
