import { Fragment, useState, type FormEvent } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Shield,
  Users,
  Trophy,
  Zap,
  Sparkles,
  Search,
  Download,
  Trash2,
  ChevronDown,
  ChevronUp,
  LogOut,
  KeyRound,
  RefreshCw,
} from 'lucide-react'
import { verifyAdminPasscode, fetchAdminParticipants, deleteExplorerRecord } from '../api'
import type { AdminParticipant } from '../api'
import { useExplorerStore } from '../store'

const ADMIN_KEY_STORAGE = 'heritageplay_admin_key'

export default function AdminPage() {
  const queryClient = useQueryClient()
  const { activeExplorerId, logoutExplorer } = useExplorerStore()
  const [adminKey, setAdminKey] = useState<string>(() =>
    typeof window !== 'undefined' ? window.sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? '' : ''
  )
  const [passcodeInput, setPasscodeInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-participants', adminKey],
    queryFn: () => fetchAdminParticipants(adminKey),
    enabled: !!adminKey,
    retry: false,
  })

  const verifyMutation = useMutation({
    mutationFn: verifyAdminPasscode,
    onSuccess: (_, code) => {
      window.sessionStorage.setItem(ADMIN_KEY_STORAGE, code)
      setAdminKey(code)
      setAuthError('')
      setPasscodeInput('')
    },
    onError: () => {
      setAuthError('Invalid admin passcode. Try: heritage-admin-2026')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteExplorerRecord,
    onSuccess: (_, deletedId) => {
      if (deletedId === activeExplorerId) {
        logoutExplorer()
      }
      queryClient.invalidateQueries({ queryKey: ['admin-participants', adminKey] })
      queryClient.invalidateQueries({ queryKey: ['explorers'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
    },
  })

  const handleLogin = (e: FormEvent) => {
    e.preventDefault()
    if (!passcodeInput.trim()) return
    verifyMutation.mutate(passcodeInput.trim())
  }

  const handleLogout = () => {
    window.sessionStorage.removeItem(ADMIN_KEY_STORAGE)
    setAdminKey('')
  }

  const handleExportCsv = (participants: AdminParticipant[]) => {
    const header = ['ID', 'Name', 'Email', 'Home State', 'Title', 'Level', 'XP', 'Smriti Shards', 'Quests Completed', 'Total Score', 'Registered At']
    const rows = participants.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.email,
      `"${(p.home_state ?? '').replace(/"/g, '""')}"`,
      `"${p.title.replace(/"/g, '""')}"`,
      p.level,
      p.xp,
      p.smriti_shards,
      p.quests_completed,
      p.total_score,
      p.created_at ?? '',
    ])
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'heritageplay-participants.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!adminKey || isError) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="heritage-card max-w-md w-full p-7 border-2 border-gold/50 shadow-royal-gold space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-royal-indigo text-gold flex items-center justify-center border border-gold/40">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-royal-indigo">Admin Portal</h1>
              <p className="text-xs text-royal-indigo/60">
                View all registered participants &amp; database records
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-royal-indigo/75 mb-1">Admin Passcode</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gold-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/85 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {authError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-300 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={verifyMutation.isPending}
              className="w-full heritage-btn-gold py-2.5 justify-center text-sm font-bold"
            >
              {verifyMutation.isPending ? 'Verifying...' : 'Unlock Admin Database'}
            </button>
          </form>

          <div className="p-3 rounded-xl bg-sandstone-50 border border-gold/30 flex items-center justify-between gap-2 text-xs">
            <span className="text-royal-indigo/70">
              Demo Passcode: <code className="font-bold text-royal-indigo">heritage-admin-2026</code>
            </span>
            <button
              type="button"
              onClick={() => verifyMutation.mutate('heritage-admin-2026')}
              className="text-xs font-bold text-gold-dark hover:underline flex-shrink-0"
            >
              Quick Unlock →
            </button>
          </div>
        </div>
      </div>
    )
  }

  const participants = data?.participants ?? []
  const summary = data?.summary
  const filtered = participants.filter((p) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.home_state ?? '').toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q)
    )
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-royal-indigo">
      {/* Header */}
      <div className="heritage-card p-6 border-2 border-gold/40 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-royal-indigo text-gold flex items-center justify-center border border-gold/40">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-royal-indigo">
              Admin Participant Registry
            </h1>
            <p className="text-xs sm:text-sm text-royal-indigo/60">
              Live SQLite database records of all registered participants, scores, and quest completions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => refetch()}
            className="heritage-btn-ghost py-2 px-3 text-xs"
            title="Refresh database records"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            onClick={() => handleExportCsv(filtered)}
            disabled={filtered.length === 0}
            className="heritage-btn-gold py-2 px-3 text-xs disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            onClick={handleLogout}
            className="py-2 px-3 rounded-lg text-xs font-semibold border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Lock Admin
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="heritage-card p-4 flex items-center gap-3">
            <Users className="w-8 h-8 text-royal-indigo" />
            <div>
              <div className="font-display text-2xl font-bold">{summary.total_participants}</div>
              <div className="text-xs text-royal-indigo/55">Registered Participants</div>
            </div>
          </div>
          <div className="heritage-card p-4 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-gold-500" />
            <div>
              <div className="font-display text-2xl font-bold">{summary.total_quests_completed}</div>
              <div className="text-xs text-royal-indigo/55">Quests Completed</div>
            </div>
          </div>
          <div className="heritage-card p-4 flex items-center gap-3">
            <Zap className="w-8 h-8 text-amber-500" />
            <div>
              <div className="font-display text-2xl font-bold">{summary.total_xp.toLocaleString()}</div>
              <div className="text-xs text-royal-indigo/55">Total XP Earned</div>
            </div>
          </div>
          <div className="heritage-card p-4 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-500" />
            <div>
              <div className="font-display text-2xl font-bold">{summary.total_smriti_shards.toLocaleString()}</div>
              <div className="text-xs text-royal-indigo/55">Total Smriti Shards</div>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-royal-indigo/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter participants by name, email, or state..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/85 border border-gold/40 text-sm text-royal-indigo focus:outline-none focus:border-gold"
        />
      </div>

      {/* Table */}
      <div className="heritage-card overflow-hidden p-0 border border-gold/40">
        {isLoading ? (
          <div className="p-8 text-center text-royal-indigo/50">Loading participant database...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-royal-indigo/50">No matching participants found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-royal-indigo text-parchment text-xs uppercase tracking-wider">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Participant</th>
                  <th className="py-3 px-4">Home State</th>
                  <th className="py-3 px-4">Level / XP</th>
                  <th className="py-3 px-4">Smriti Shards</th>
                  <th className="py-3 px-4">Quests</th>
                  <th className="py-3 px-4">Total Score</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/15">
                {filtered.map((p) => {
                  const isExpanded = expandedId === p.id
                  return (
                    <Fragment key={p.id}>
                      <tr className="hover:bg-gold/5 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-royal-indigo/60">#{p.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-royal-indigo">{p.name}</div>
                          <div className="text-xs text-royal-indigo/60">{p.email}</div>
                          <div className="text-[11px] italic text-gold-dark">{p.title}</div>
                        </td>
                        <td className="py-3 px-4 text-xs">{p.home_state ?? '—'}</td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-royal-indigo/10 text-royal-indigo text-xs font-bold mr-1.5">
                            Lv.{p.level}
                          </span>
                          <span className="text-xs font-bold text-gold-dark">{p.xp} XP</span>
                        </td>
                        <td className="py-3 px-4 text-xs font-bold text-amber-700">{p.smriti_shards}</td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          {p.quests_completed} done
                          {p.quests_in_progress > 0 && (
                            <span className="text-royal-indigo/50"> · {p.quests_in_progress} active</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs font-bold">{p.total_score}</td>
                        <td className="py-3 px-4 text-xs text-royal-indigo/60">
                          {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setExpandedId(isExpanded ? null : p.id)}
                              className="px-2 py-1 rounded-lg bg-sandstone-100 hover:bg-sandstone-200 border border-gold/30 text-xs font-semibold inline-flex items-center gap-1"
                            >
                              History {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete participant "${p.name}" (${p.email})?`)) {
                                  deleteMutation.mutate(p.id)
                                }
                              }}
                              disabled={deleteMutation.isPending}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-600"
                              title="Delete participant"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-sandstone-50/70">
                          <td colSpan={9} className="px-6 py-3">
                            <div className="text-xs font-bold text-royal-indigo/70 mb-2">
                              Quest &amp; Game History for {p.name}
                            </div>
                            {p.quest_history.length === 0 ? (
                              <p className="text-xs text-royal-indigo/50 italic">No quests recorded yet.</p>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {p.quest_history.map((qh, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2.5 rounded-lg bg-parchment border border-gold/25 flex items-center justify-between gap-2 text-xs"
                                  >
                                    <div className="min-w-0">
                                      <div className="font-semibold text-royal-indigo truncate">{qh.quest_title}</div>
                                      {qh.notes && (
                                        <div className="text-[11px] text-royal-indigo/55 truncate">{qh.notes}</div>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        qh.status === 'COMPLETED'
                                          ? 'bg-green-100 text-green-700'
                                          : 'bg-amber-100 text-amber-700'
                                      }`}>
                                        {qh.status}
                                      </span>
                                      <span className="font-bold text-gold-dark">{qh.score} pts</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
