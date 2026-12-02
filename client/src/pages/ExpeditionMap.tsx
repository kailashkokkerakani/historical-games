import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { 
  Compass, 
  ArrowRight, 
  Sparkles, 
  Trophy, 
  Gem,
} from 'lucide-react'
import { fetchRealms } from '../api'
import { useLangStore } from '../store'
import { t, REALM_COLORS, tierColor } from '../utils'
import { REALM_GUIDES } from '../data/realmGuides'


// ViewBox coordinates for the detailed SVG map
const MAP_W = 740
const MAP_H = 840

// Accurate geographic coordinates for the 6 Heritage Realms on our SVG canvas (740 x 840)
// 1. Deccan (Warangal/Ramappa, Telangana)
// 2. Chola (Thanjavur, Tamil Nadu / Cauvery)
// 3. Rajputana (Dholavira, Kutch / Patan, Gujarat / Rajasthan)
// 4. Magadha (Nalanda / Sarnath, Bihar/UP)
// 5. Kalinga (Konark / Puri, Odisha)
// 6. Brahmaputra (Kaziranga / Majuli, Assam & Meghalaya)
const REALM_GEO_COORDS: Record<number, { x: number; y: number; landmark: string; eraBadge: string }> = {
  1: { x: 335, y: 520, landmark: 'Warangal & Ramappa', eraBadge: 'Kakatiya Golden Age' },
  2: { x: 310, y: 705, landmark: 'Thanjavur Brihadeeswara', eraBadge: 'Imperial Chola Dynasties' },
  3: { x: 175, y: 395, landmark: 'Dholavira Citadel & Dunes', eraBadge: 'Harappan & Solanki Eras' },
  4: { x: 440, y: 320, landmark: 'Nalanda Mahavihara', eraBadge: 'Classical Magadha Empire' },
  5: { x: 475, y: 475, landmark: 'Konark Sun Temple', eraBadge: 'Eastern Ganga Dynasty' },
  6: { x: 625, y: 285, landmark: 'Majuli & Cherrapunji', eraBadge: 'Ahom & Khasi Mistlands' },
}

export default function ExpeditionMap() {
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const { data: realms = [], isLoading, isError } = useQuery({ 
    queryKey: ['realms'], 
    queryFn: fetchRealms 
  })

  // Selected realm for the right-hand inspection & quest preview panel
  const [selectedRealmId, setSelectedRealmId] = useState<number | null>(null)

  // Default to Realm 1 if none clicked yet once data arrives
  const activeRealm = useMemo(() => {
    if (realms.length === 0) return null
    if (selectedRealmId) {
      const found = realms.find(r => r.id === selectedRealmId)
      if (found) return found
    }
    return realms[0]
  }, [realms, selectedRealmId])

  // Dotted golden trail linking the 6 realms in expedition order
  const expeditionTrailPoints = useMemo(() => {
    if (realms.length === 0) return ''
    const sorted = [...realms].sort((a, b) => a.order_index - b.order_index)
    return sorted
      .map(r => {
        const coords = REALM_GEO_COORDS[r.id] || { x: r.map_x ?? 300, y: r.map_y ?? 400 }
        return `${coords.x},${coords.y}`
      })
      .join(' ')
  }, [realms])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Experience Intro Banner — harmonized with the Jaisalmer Sandstone heritage backdrop */}
      <div className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#5C2E14] via-[#7E431E] to-[#9B5928] border border-[#E3B46F]/65 shadow-elevated">
        <img
          src="/bg-heritage.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-soft-light pointer-events-none"
        />
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#F5CC7A]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#D98A3C]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF5DF]/15 text-[#FDE3A7] border border-[#E8BE76]/55 text-[11px] font-bold uppercase tracking-widest mb-2">
            <Compass className="w-3.5 h-3.5 text-[#FDE3A7]" />
            <span>Interactive World Expedition</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#FFF8EB] drop-shadow-sm">
            Pan-Indian Cultural Expedition
          </h1>
          <p className="text-xs sm:text-sm text-[#FCEFD8]/90 mt-1.5 max-w-2xl leading-relaxed">
            Select any historical territory on the interactive map to inspect its ancient architecture, cultural artwork badge, and unlock its playable trials.
          </p>
        </div>

        {/* Quick Realm Filter Pills */}
        <div className="relative z-10 flex items-center gap-1.5 flex-wrap">
          {realms.map((r, i) => {
            const isSelected = activeRealm?.id === r.id
            const color = REALM_COLORS[i % REALM_COLORS.length]
            return (
              <button
                key={r.id}
                onClick={() => setSelectedRealmId(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isSelected 
                    ? 'bg-[#F7D794] text-[#4A220D] shadow-md border border-[#FFF3D1] scale-105' 
                    : 'bg-[#3B1B0A]/35 text-[#FFF6E5] hover:bg-[#3B1B0A]/55 border border-[#E3B46F]/45 backdrop-blur-sm'
                }`}
              >
                <span className="w-2 h-2 rounded-full ring-1 ring-white/60" style={{ backgroundColor: color.accent }} />
                <span>{t(r.translations, lang, 'name', r.name).split(' ')[0]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Split-Screen Layout: 60% Map on Left, 40% Story/Quest Panel on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column (7 cols ≈ 60%): Detailed Interactive India SVG Map */}
        <div className="lg:col-span-7 heritage-card p-4 sm:p-5 relative overflow-hidden bg-sandstone-50/90 border border-gold/40 shadow-elevated">
          
          {/* Header & Map Compass overlay */}
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-royal-indigo">
                Subcontinent Cartography
              </span>
            </div>
            <span className="text-[11px] font-semibold text-royal-indigo/50">
              Click pins or regions to inspect
            </span>
          </div>

          {isLoading && (
            <div className="h-[560px] flex items-center justify-center">
              <div className="skeleton w-72 h-96 rounded-2xl" />
            </div>
          )}

          {isError && (
            <div className="h-[400px] flex items-center justify-center text-sm text-red-700">
              Failed to load realm cartography.
            </div>
          )}

          {!isLoading && !isError && (
            <div className="relative w-full aspect-[740/840] max-h-[720px] flex items-center justify-center select-none">
              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                className="w-full h-full drop-shadow-md"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Subtle parchment background gradient for map sea */}
                  <radialGradient id="oceanGrad" cx="50%" cy="50%" r="60%">
                    <stop offset="0%" stopColor="#FAF3E3" />
                    <stop offset="60%" stopColor="#F4EBD7" />
                    <stop offset="100%" stopColor="#EBDCB9" />
                  </radialGradient>

                  {/* Sandstone terrain gradient */}
                  <linearGradient id="landmassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFDF9" />
                    <stop offset="50%" stopColor="#FAF2DF" />
                    <stop offset="100%" stopColor="#F2E4C2" />
                  </linearGradient>

                  {/* Active Selected Territory Gold Glow */}
                  <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#D99B26" floodOpacity="0.8" />
                  </filter>

                  {/* Pin Pulse Animation */}
                  <filter id="shadowSoft">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#1B264F" floodOpacity="0.3" />
                  </filter>
                </defs>

                {/* Ocean & Cartographic Backdrop */}
                <rect width={MAP_W} height={MAP_H} rx="18" fill="url(#oceanGrad)" stroke="#D99B26" strokeWidth="1.5" strokeOpacity="0.3" />

                {/* Subtle Latitude / Longitude Navigation Grid */}
                <g stroke="#D99B26" strokeWidth="0.5" strokeOpacity="0.18" strokeDasharray="3 4">
                  <line x1="80" y1="200" x2="680" y2="200" />
                  <line x1="80" y1="360" x2="680" y2="360" />
                  <line x1="80" y1="520" x2="680" y2="520" />
                  <line x1="80" y1="680" x2="680" y2="680" />
                  <line x1="200" y1="60" x2="200" y2="780" />
                  <line x1="360" y1="60" x2="360" y2="780" />
                  <line x1="520" y1="60" x2="520" y2="780" />
                </g>

                {/* Coastal Wave Ripples (Arabian Sea & Bay of Bengal) */}
                <g fill="none" stroke="#2563EB" strokeWidth="0.75" strokeOpacity="0.18">
                  <path d="M 90 530 Q 115 520 140 530 T 190 530" />
                  <path d="M 80 580 Q 105 570 130 580 T 180 580" />
                  <path d="M 100 640 Q 125 630 150 640 T 200 640" />
                  <path d="M 490 580 Q 515 570 540 580 T 590 580" />
                  <path d="M 480 640 Q 505 630 530 640 T 580 640" />
                  <path d="M 460 700 Q 485 690 510 700 T 560 700" />
                </g>

                {/* Ocean Title Annotations */}
                <text x="135" y="605" fill="#1B264F" fillOpacity="0.25" fontSize="11" fontFamily="'Cinzel', serif" fontStyle="italic" letterSpacing="0.1em">
                  ARABIAN SEA
                </text>
                <text x="510" y="625" fill="#1B264F" fillOpacity="0.25" fontSize="11" fontFamily="'Cinzel', serif" fontStyle="italic" letterSpacing="0.1em">
                  BAY OF BENGAL
                </text>
                <text x="310" y="810" fill="#1B264F" fillOpacity="0.25" fontSize="11" fontFamily="'Cinzel', serif" fontStyle="italic" letterSpacing="0.1em" textAnchor="middle">
                  INDIAN OCEAN
                </text>

                {/* Accurate, Detailed India Silhouette Path */}
                {/* Outlines: Kashmir/Ladakh north -> Punjab -> Thar/Rajasthan -> Rann of Kutch -> Gujarat peninsulas -> Konkan -> Malabar -> Cape Comorin -> Coromandel -> Andhra coast -> Odisha -> Bengal delta -> Assam/Meghalaya -> Arunachal -> Himalayas */}
                <path
                  d="
                    M 250,55 
                    C 265,30 295,30 310,50 
                    C 325,40 350,50 355,75 
                    C 365,90 380,95 385,115
                    C 375,130 365,145 350,150 
                    C 320,160 300,185 275,195 
                    C 245,210 220,240 205,275 
                    C 195,300 170,335 155,365 
                    C 135,395 105,420 120,445 
                    C 135,465 175,465 195,450 
                    C 205,465 195,490 180,505 
                    C 175,520 200,530 215,535 
                    C 220,560 215,590 225,620 
                    C 235,650 250,685 265,720 
                    C 275,745 295,780 305,795 
                    C 310,802 318,802 322,795 
                    C 335,770 350,740 365,705 
                    C 380,670 405,630 420,590 
                    C 435,550 455,520 480,485 
                    C 505,450 515,415 505,385 
                    C 490,365 470,355 450,340 
                    C 440,325 450,310 470,305 
                    C 495,300 525,300 550,310 
                    C 575,320 610,315 635,300 
                    C 660,285 680,260 675,235 
                    C 670,215 645,220 620,230 
                    C 595,240 565,245 540,240 
                    C 515,235 480,230 460,215 
                    C 440,200 410,195 385,175 
                    C 365,155 330,140 310,120 
                    C 285,100 260,80 250,55 Z
                  "
                  fill="url(#landmassGrad)"
                  stroke="#7B542A"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  filter="url(#shadowSoft)"
                />

                {/* Major Sacred River Paths */}
                {/* 1. Ganga System (Himalayas through Magadha & Bengal) */}
                <path
                  d="M 335,145 Q 380,200 420,250 T 485,340 T 505,400"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="1.8"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
                {/* 2. Brahmaputra (Tibet to Assam loop) */}
                <path
                  d="M 660,235 Q 630,260 590,275 T 525,310"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
                {/* 3. Godavari & Krishna (Deccan heartland) */}
                <path
                  d="M 235,530 Q 300,535 370,555 T 450,560"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  strokeLinecap="round"
                />
                {/* 4. Cauvery (Chola Delta) */}
                <path
                  d="M 255,680 Q 300,690 355,705"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  strokeLinecap="round"
                />

                {/* Himalayas Mountain Ridge Peaks (Top North Arc) */}
                <g stroke="#7B542A" strokeWidth="1.5" fill="#FAF3E3" fillOpacity="0.8">
                  <path d="M 250,60 L 265,42 L 280,60 Z" />
                  <path d="M 275,60 L 295,35 L 315,60 Z" />
                  <path d="M 310,60 L 330,38 L 350,60 Z" />
                  <path d="M 345,70 L 365,48 L 385,70 Z" />
                  <path d="M 380,85 L 400,62 L 420,85 Z" />
                </g>
                <text x="325" y="32" fill="#7B542A" fontSize="10" fontFamily="'Cinzel', serif" fontWeight="bold" textAnchor="middle" letterSpacing="0.1em">
                  ▲ HIMALAYAN FRONTIER ▲
                </text>

                {/* Dotted Golden Expedition Trail Connecting All 6 Realms */}
                {expeditionTrailPoints && (
                  <polyline
                    points={expeditionTrailPoints}
                    fill="none"
                    stroke="#D99B26"
                    strokeWidth="2"
                    strokeDasharray="4 6"
                    strokeOpacity="0.75"
                  />
                )}

                {/* Ornate Compass Rose (Top Right) */}
                <g transform="translate(640, 95)">
                  <circle r="30" fill="#FFFDF9" stroke="#D99B26" strokeWidth="1.5" filter="url(#shadowSoft)" />
                  <circle r="22" fill="none" stroke="#D99B26" strokeWidth="0.75" strokeDasharray="2 3" />
                  {/* Points */}
                  <polygon points="0,-26 4,-7 0,0 -4,-7" fill="#1B264F" />
                  <polygon points="0,26 4,7 0,0 -4,7" fill="#D99B26" />
                  <polygon points="-26,0 -7,-4 0,0 -7,4" fill="#D99B26" />
                  <polygon points="26,0 7,-4 0,0 7,4" fill="#D99B26" />
                  <text x="0" y="-12" textAnchor="middle" fill="#FAF3E3" fontSize="8" fontWeight="bold" fontFamily="sans-serif">N</text>
                  <circle r="3" fill="#D99B26" />
                </g>

                {/* Animated Interactive Realm Pins */}
                {realms.map((realm, i) => {
                  const geo = REALM_GEO_COORDS[realm.id] || { 
                    x: realm.map_x ?? 300, 
                    y: realm.map_y ?? 400, 
                    landmark: realm.region ?? 'Historical Realm',
                    eraBadge: realm.era ?? 'Ancient'
                  }
                  const isSelected = activeRealm?.id === realm.id
                  const color = REALM_COLORS[i % REALM_COLORS.length]
                  const realmName = t(realm.translations, lang, 'name', realm.name)

                  return (
                    <g
                      key={realm.id}
                      transform={`translate(${geo.x}, ${geo.y})`}
                      onClick={() => setSelectedRealmId(realm.id)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                    >
                      {/* Radiating Radar Ring */}
                      <circle
                        r="18"
                        fill="none"
                        stroke={color.accent}
                        strokeWidth="1.5"
                        opacity={isSelected ? '0.8' : '0.4'}
                      >
                        <animate
                          attributeName="r"
                          from="14"
                          to={isSelected ? '34' : '26'}
                          dur="2.4s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          from="0.8"
                          to="0"
                          dur="2.4s"
                          repeatCount="indefinite"
                        />
                      </circle>

                      {/* Outer Shield Halo */}
                      <circle
                        r={isSelected ? 16 : 12}
                        fill={isSelected ? '#1B264F' : '#FFFDF9'}
                        stroke={color.accent}
                        strokeWidth={isSelected ? 3 : 2}
                        filter={isSelected ? 'url(#glowGold)' : 'url(#shadowSoft)'}
                        className="transition-all duration-300"
                      />

                      {/* Center Gem Pin */}
                      <circle
                        r={isSelected ? 7 : 5}
                        fill={color.pin}
                      />

                      {/* Order Number Badge */}
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill={isSelected ? '#FAF3E3' : '#1B264F'}
                        fontSize="8"
                        fontWeight="bold"
                        fontFamily="'Cinzel', serif"
                      >
                        {realm.order_index}
                      </text>

                      {/* Hover / Selected Territory Label Pill */}
                      <g 
                        transform={`translate(0, ${geo.y > 650 ? -28 : 26})`}
                        className={`transition-opacity duration-200 pointer-events-none ${
                          isSelected ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
                        }`}
                      >
                        <rect
                          x={-realmName.length * 4 - 14}
                          y="-10"
                          width={realmName.length * 8 + 28}
                          height="20"
                          rx="10"
                          fill="#1B264F"
                          stroke={isSelected ? '#D99B26' : 'rgba(217, 155, 38, 0.4)'}
                          strokeWidth={isSelected ? 1.5 : 1}
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill="#FAF3E3"
                          fontSize="9.5"
                          fontFamily="'Cinzel', serif"
                          fontWeight="bold"
                        >
                          {realmName}
                        </text>
                      </g>
                    </g>
                  )
                })}
              </svg>
            </div>
          )}

          {/* Bottom Map Legend */}
          <div className="mt-3 pt-3 border-t border-gold/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-royal-indigo/65">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-gold border border-royal-indigo" />
                <span>Active Territory</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 border-b border-dashed border-gold" />
                <span>Expedition Trail</span>
              </span>
            </div>
            <span className="italic font-serif">
              6 Historic Civilizations Catalogued
            </span>
          </div>
        </div>

        {/* Right Column (5 cols ≈ 40%): Interactive Realm Story & Quest Preview Panel */}
        <div className="lg:col-span-5 space-y-4">
          {activeRealm ? (
            <div className="relative overflow-hidden heritage-card p-6 bg-parchment-light border-2 border-gold/50 shadow-royal-gold space-y-5 animate-in fade-in duration-300">
              {REALM_GUIDES[activeRealm.id] && (
                <>
                  <img
                    src={REALM_GUIDES[activeRealm.id].imageUrl}
                    alt={REALM_GUIDES[activeRealm.id].imageCaption}
                    className="absolute inset-0 w-full h-full object-cover blur-[2px] scale-105 opacity-40 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-parchment/70 via-parchment/60 to-parchment/80 pointer-events-none" />
                </>
              )}
              <div className="relative z-10 space-y-5">
              
              {/* Realm Era Badge & Difficulty */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold/15 text-gold-dark border border-gold/40">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  {REALM_GEO_COORDS[activeRealm.id]?.eraBadge ?? activeRealm.era}
                </span>
                <span className={tierColor(activeRealm.difficulty_tier)}>
                  {activeRealm.difficulty_tier} Tier
                </span>
              </div>

              {/* Title & Regional Landmark */}
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-royal-indigo/60">
                  Realm #{activeRealm.order_index} · {REALM_GEO_COORDS[activeRealm.id]?.landmark ?? activeRealm.region}
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-royal-indigo mt-1 leading-tight">
                  {t(activeRealm.translations, lang, 'name', activeRealm.name)}
                </h2>
                <p className="text-sm font-semibold text-gold-dark mt-1">
                  {t(activeRealm.translations, lang, 'theme', activeRealm.theme)}
                </p>
              </div>

              {/* Historical Lore Summary */}
              <div className="p-4 rounded-xl bg-sandstone-100/70 border border-gold/25 text-sm text-royal-indigo/85 leading-relaxed font-serif italic">
                "{t(activeRealm.translations, lang, 'description', activeRealm.description)}"
              </div>

              {/* Cultural Highlights & Stats Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-sandstone-50 border border-gold/25">
                  <div className="text-royal-indigo/50 uppercase font-bold tracking-wider text-[10px] flex items-center gap-1">
                    <Trophy className="w-3 h-3 text-gold" /> Quests
                  </div>
                  <div className="text-base font-bold text-royal-indigo mt-0.5">
                    {activeRealm.quests?.length ?? 2} Trials Ready
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-sandstone-50 border border-gold/25">
                  <div className="text-royal-indigo/50 uppercase font-bold tracking-wider text-[10px] flex items-center gap-1">
                    <Gem className="w-3 h-3 text-royal-accent" /> Artifacts
                  </div>
                  <div className="text-base font-bold text-royal-indigo mt-0.5">
                    2 Relics Unlocked
                  </div>
                </div>
              </div>

              {/* Quests Preview in this Realm */}
              {activeRealm.quests && activeRealm.quests.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-royal-indigo/70">
                    Expedition Trials in this Territory:
                  </span>
                  <div className="space-y-2">
                    {activeRealm.quests.map((q) => (
                      <div
                        key={q.id}
                        className="p-3 rounded-xl bg-sandstone-50 border border-gold/30 flex items-center justify-between gap-2 hover:border-gold transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-royal-indigo truncate">
                            {t(q.translations, lang, 'title', q.title)}
                          </p>
                          <p className="text-[11px] text-royal-indigo/60 truncate">
                            +{q.xp_reward} XP · {q.difficulty}
                          </p>
                        </div>
                        <button
                          onClick={() => navigate(`/quests/${q.id}/play`)}
                          className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-royal-indigo text-parchment hover:bg-royal-accent transition-colors flex-shrink-0"
                        >
                          Play
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prominent CTA Button: Begin Expedition Quest */}
              <div className="pt-2">
                <button
                  onClick={() => navigate(`/realms/${activeRealm.id}`)}
                  className="w-full heritage-btn-gold py-3.5 px-6 rounded-xl text-base justify-center font-bold tracking-wide shadow-lg group"
                >
                  <span>Begin Expedition Quest</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              </div>

            </div>
          ) : (
            <div className="heritage-card p-12 text-center text-royal-indigo/50">
              Select a territory pin on the map to begin.
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}
