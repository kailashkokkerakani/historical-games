import { Routes, Route, NavLink, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  Compass, 
  Vault, 
  Scroll, 
  Crown, 
  Sparkles, 
  Zap, 
  ShieldCheck,
  Menu,
  X,
  Gamepad2,
  Volume2,
  VolumeX,
  LogIn,
  Shield
} from 'lucide-react'
import { useState } from 'react'
import { useExplorerStore } from './store'
import { isSoundMuted, setSoundMuted } from './utils/soundEffects'
import { fetchExplorerSummary } from './api'
import ExpeditionMap from './pages/ExpeditionMap'
import MuseumPage from './pages/MuseumPage'
import DashboardPage from './pages/DashboardPage'
import LeaderboardPage from './pages/LeaderboardPage'
import RealmDetail from './pages/RealmDetail'
import ArtifactDetail from './pages/ArtifactDetail'
import QuestPlayPage from './pages/QuestPlayPage'
import GameLauncherModal from './components/GameLauncherModal'
import ParticipantLoginModal from './components/ParticipantLoginModal'
import AdminPage from './pages/AdminPage'

const NAV_TABS = [
  { to: '/', icon: Compass, label: 'World Expedition' },
  { to: '/museum', icon: Vault, label: 'Artifact Vault' },
  { to: '/dashboard', icon: Scroll, label: 'Chronicle Stats' },
  { to: '/leaderboard', icon: Crown, label: 'Hall of Explorers' },
  { to: '/admin', icon: Shield, label: 'Admin' },
]

export default function App() {
  const { activeExplorerId } = useExplorerStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [gamesModalOpen, setGamesModalOpen] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [muted, setMuted] = useState(() => isSoundMuted())

  const toggleSound = () => {
    const next = !muted
    setSoundMuted(next)
    setMuted(next)
  }

  const { data: expSummary } = useQuery({
    queryKey: ['explorer-summary', activeExplorerId],
    queryFn: () => fetchExplorerSummary(activeExplorerId),
    enabled: !!activeExplorerId,
  })

  const exp = expSummary?.explorer

  return (
    <div className="relative min-h-screen flex flex-col text-royal-indigo selection:bg-gold/30 selection:text-royal-indigo">
      {/* Global Atmospheric Indian Heritage Sandstone & Palace Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/bg-heritage.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover scale-105 opacity-95"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250, 240, 220, 0.52) 0%, rgba(243, 225, 192, 0.46) 45%, rgba(232, 206, 165, 0.58) 100%)',
          }}
        />
      </div>

      {/* Sleek Royal Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-parchment-light/92 backdrop-blur-md border-b border-gold/35 shadow-parchment">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Logo & Brand Wordmark */}
          <Link to="/" className="flex items-center gap-3.5 group flex-shrink-0">
            {/* Ornate Golden Emblem */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-royal-indigo via-royal-accent to-royal-indigo p-0.5 shadow-md shadow-royal-indigo/15 group-hover:shadow-gold-glow transition-all duration-300">
              <div className="w-full h-full rounded-[10px] bg-parchment flex items-center justify-center border border-gold/40 relative overflow-hidden">
                <div className="absolute inset-0 bg-gold/10 pointer-events-none" />
                <Compass className="w-6 h-6 text-gold group-hover:rotate-45 transition-transform duration-500" />
              </div>
            </div>
            
            {/* Brand Titles */}
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-2xl tracking-wide text-royal-indigo">
                  Heritage<span className="text-gold">Play</span>
                </span>
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-gold/15 text-gold-dark border border-gold/30">
                  Live
                </span>
              </div>
              <span className="text-[11px] font-medium tracking-wide text-royal-indigo/60 -mt-0.5">
                Interactive Cultural &amp; Historical Adventure
              </span>
            </div>
          </Link>

          {/* Centered Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            {NAV_TABS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all duration-200 ${
                    isActive
                      ? 'bg-royal-indigo text-parchment shadow-md border border-gold/40'
                      : 'text-royal-indigo/70 hover:text-royal-indigo hover:bg-sandstone-100/80 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
            <button
              onClick={() => setGamesModalOpen(true)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all duration-200 ${
                gamesModalOpen
                  ? 'bg-royal-indigo text-parchment shadow-md border border-gold/40'
                  : 'text-royal-indigo/70 hover:text-royal-indigo hover:bg-sandstone-100/80 border border-transparent'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Play Games</span>
            </button>
          </nav>

          {/* Right Header Utilities: Explorer Badges & Audio */}
          <div className="flex items-center gap-3">
            
            {/* Participant Stats Badge & Login Switcher */}
            {exp ? (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="hidden sm:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-sandstone-50 border border-gold/35 shadow-sm hover:border-gold hover:shadow-md transition-all group"
                title="Switch participant or sign in"
              >
                <div className="w-7 h-7 rounded-full bg-royal-indigo text-parchment flex items-center justify-center text-xs font-bold font-display shadow-inner">
                  {exp.level}
                </div>
                <div className="flex flex-col text-left text-xs">
                  <div className="font-bold text-royal-indigo leading-tight group-hover:text-gold-dark transition-colors flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-gold" />
                    <span className="truncate max-w-[90px]">{exp.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-royal-indigo/70">
                    <span className="text-gold-dark flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5 fill-current" /> {exp.xp} XP
                    </span>
                    <span className="text-royal-accent flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> {exp.smriti_shards} Shards
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-royal-indigo text-parchment border border-gold/50 text-xs font-bold shadow-sm hover:bg-royal-accent transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-gold" />
                <span>Participant Login</span>
              </button>
            )}

            {/* Sound Effects Toggle */}
            <button
              onClick={toggleSound}
              className={`p-2 rounded-lg border transition-all ${
                muted
                  ? 'bg-sandstone-100 text-royal-indigo/50 border-gold/25 hover:text-royal-indigo'
                  : 'bg-gold/15 text-gold-dark border-gold/40 hover:bg-gold/25'
              }`}
              title={muted ? 'Unmute game sounds' : 'Mute game sounds'}
              aria-label={muted ? 'Unmute game sounds' : 'Mute game sounds'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-2 rounded-lg text-royal-indigo hover:bg-sandstone-100 border border-gold/30"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gold/20 bg-parchment px-4 py-3 space-y-2 shadow-lg animate-in slide-in-from-top-2">
            {NAV_TABS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold ${
                    isActive
                      ? 'bg-royal-indigo text-parchment'
                      : 'text-royal-indigo/80 hover:bg-sandstone-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-gold" />
                <span>{label}</span>
              </NavLink>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                setGamesModalOpen(true)
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-royal-indigo/80 hover:bg-sandstone-100"
            >
              <Gamepad2 className="w-4 h-4 text-gold" />
              <span>Play Games</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false)
                setLoginModalOpen(true)
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-royal-indigo/80 hover:bg-sandstone-100"
            >
              <LogIn className="w-4 h-4 text-gold" />
              <span>{exp ? `Participant: ${exp.name} (Switch)` : 'Participant Login'}</span>
            </button>

            {exp && (
              <div className="pt-2 border-t border-gold/20 flex items-center justify-between text-xs text-royal-indigo">
                <span className="font-semibold">{exp.name} (Lv.{exp.level})</span>
                <div className="flex items-center gap-2">
                  <span className="text-gold-dark font-bold">{exp.xp} XP</span>
                  <span className="text-royal-accent font-bold">{exp.smriti_shards} Shards</span>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Experience Viewport */}
      <main className="relative z-10 flex-1">
        <Routes>
          <Route path="/" element={<ExpeditionMap />} />
          <Route path="/realms/:id" element={<RealmDetail />} />
          <Route path="/quests/:id/play" element={<QuestPlayPage />} />
          <Route path="/museum" element={<MuseumPage />} />
          <Route path="/artifacts/:id" element={<ArtifactDetail />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      {/* Royal Adventure Footer */}
      <footer className="relative z-10 border-t border-gold/35 bg-parchment-light/88 backdrop-blur-md py-6 text-center text-xs text-royal-indigo/65">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-royal-indigo">
            <Compass className="w-4 h-4 text-gold" />
            <span>HeritagePlay</span>
            <span className="text-xs font-normal text-royal-indigo/50">· Cultural Discovery Platform</span>
          </div>
          <p className="text-royal-indigo/50">
            Crafted for Interactive Exploration across 6 Historic Indian Subcontinent Realms
          </p>
        </div>
      </footer>

      <GameLauncherModal open={gamesModalOpen} onClose={() => setGamesModalOpen(false)} />
      <ParticipantLoginModal open={loginModalOpen} onClose={() => setLoginModalOpen(false)} />
    </div>
  )
}
