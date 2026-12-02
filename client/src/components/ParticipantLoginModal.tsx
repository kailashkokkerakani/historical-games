import { useState, type FormEvent } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, LogIn, UserPlus, LogOut, ShieldCheck, Zap, Sparkles, CheckCircle2 } from 'lucide-react'
import { fetchExplorers, loginParticipant } from '../api'
import { useExplorerStore } from '../store'
import type { Explorer } from '../types'

interface ParticipantLoginModalProps {
  open: boolean
  onClose: () => void
}

const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Gujarat',
  'Rajasthan',
  'Bihar',
  'Odisha',
  'West Bengal',
  'Assam',
  'Meghalaya',
  'Delhi',
]

export default function ParticipantLoginModal({ open, onClose }: ParticipantLoginModalProps) {
  const { activeExplorerId, setActiveExplorer, logoutExplorer } = useExplorerStore()
  const queryClient = useQueryClient()

  const [mode, setMode] = useState<'signin' | 'register'>('signin')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [homeState, setHomeState] = useState('Telangana')
  const [title, setTitle] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const { data: explorers = [] } = useQuery<Explorer[]>({
    queryKey: ['explorers'],
    queryFn: () => fetchExplorers(),
    enabled: open,
  })

  const loginMutation = useMutation({
    mutationFn: loginParticipant,
    onSuccess: (res) => {
      setActiveExplorer(res.explorer.id)
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
      queryClient.invalidateQueries({ queryKey: ['admin-participants'] })
      queryClient.invalidateQueries({ queryKey: ['explorer-summary', res.explorer.id] })
      queryClient.invalidateQueries({ queryKey: ['explorer-detail', res.explorer.id] })
      setErrorMsg('')
      setEmail('')
      setName('')
      setTitle('')
      onClose()
    },
    onError: (err: unknown) => {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Could not sign in. Please check your details.'
      setErrorMsg(detail)
    },
  })

  if (!open) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.')
      return
    }
    if (mode === 'register' && !name.trim()) {
      setErrorMsg('Please enter your full name to register.')
      return
    }
    loginMutation.mutate(
      mode === 'register'
        ? { email: email.trim(), name: name.trim(), home_state: homeState, title: title.trim() || undefined }
        : { email: email.trim() }
    )
  }

  const handleQuickSelect = (explorerId: number) => {
    setActiveExplorer(explorerId)
    queryClient.invalidateQueries({ queryKey: ['explorer-summary', explorerId] })
    setErrorMsg('')
    onClose()
  }

  const handleLogout = () => {
    logoutExplorer()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-royal-indigo/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-parchment border-2 border-gold-400/60 shadow-royal-gold text-royal-indigo">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-parchment-light border-b border-gold/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-royal-indigo text-gold flex items-center justify-center border border-gold/40">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-royal-indigo">Participant Login</h2>
              <p className="text-xs text-royal-indigo/60">
                Sign in or register to save your XP, Smriti Shards, and Artifacts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-royal-indigo/70 hover:text-royal-indigo hover:bg-sandstone-100 border border-gold/30"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-sandstone-100 border border-gold/30">
            <button
              type="button"
              onClick={() => {
                setMode('signin')
                setErrorMsg('')
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'signin'
                  ? 'bg-royal-indigo text-parchment shadow-sm'
                  : 'text-royal-indigo/70 hover:text-royal-indigo'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setErrorMsg('')
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'register'
                  ? 'bg-royal-indigo text-parchment shadow-sm'
                  : 'text-royal-indigo/70 hover:text-royal-indigo'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register New Participant
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-royal-indigo/75 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-royal-indigo/75 mb-1">Participant Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., ananya@heritageplay.in"
                className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-royal-indigo/75 mb-1">Home State</label>
                  <select
                    value={homeState}
                    onChange={(e) => setHomeState(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-royal-indigo/75 mb-1">Explorer Title (optional)</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Heritage Seeker"
                    className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-300 text-xs text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full heritage-btn-gold py-2.5 justify-center text-sm font-bold disabled:opacity-50"
            >
              {loginMutation.isPending
                ? 'Signing in...'
                : mode === 'register'
                ? 'Create Account & Start Expedition'
                : 'Sign In with Email'}
            </button>
          </form>

          {/* Quick 1-Click Participant Switcher */}
          {explorers.length > 0 && (
            <div className="pt-2 border-t border-gold/25">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-royal-indigo/60">
                  Quick Sign-In (Registered Participants)
                </span>
                {activeExplorerId > 0 && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <LogOut className="w-3 h-3" /> Sign Out
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {explorers.map((exp) => {
                  const isCurrent = exp.id === activeExplorerId
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => handleQuickSelect(exp.id)}
                      className={`text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-royal-indigo text-parchment border-gold shadow-sm'
                          : 'bg-parchment-light hover:bg-sandstone-100 border-gold/30 text-royal-indigo'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold truncate">{exp.name}</span>
                          {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-gold flex-shrink-0" />}
                        </div>
                        <p className={`text-[10px] truncate ${isCurrent ? 'text-parchment/70' : 'text-royal-indigo/50'}`}>
                          {exp.email}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0 text-[10px] font-bold">
                        <div className="flex items-center justify-end gap-0.5 text-gold">
                          <Zap className="w-2.5 h-2.5" /> {exp.xp}
                        </div>
                        <div className={`flex items-center justify-end gap-0.5 ${isCurrent ? 'text-parchment/80' : 'text-royal-indigo/60'}`}>
                          <Sparkles className="w-2.5 h-2.5" /> {exp.smriti_shards}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
