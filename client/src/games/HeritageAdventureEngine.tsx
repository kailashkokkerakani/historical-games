import { useState, useEffect, useCallback } from 'react'
import {
  Heart,
  RotateCcw,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Trophy,
  Lock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ScrollText,
  ChevronRight,
  Compass,
  Award,
} from 'lucide-react'
import {
  getHeritageAdventure,
  type ExplorationLevel,
  type SequenceLevel,
  type AdventureTheme,
} from '../data/heritageAdventures'
import { REALM_GUIDES } from '../data/realmGuides'
import {
  playClickSound,
  playErrorSound,
  playMoveSound,
  playPickupSound,
  playVictorySound,
} from '../utils/soundEffects'
import type { MiniGameProps } from './types'

interface Pos {
  r: number
  c: number
}

function findStartPos(rows: string[]): Pos {
  for (let r = 0; r < rows.length; r++) {
    const c = rows[r].indexOf('S')
    if (c !== -1) return { r, c }
  }
  return { r: 0, c: 0 }
}

// Deterministic scramble order for the 4 Level-2 sequence steps
const SCRAMBLE_ORDER = [2, 0, 3, 1] as const

interface ExploreStageProps {
  level: ExplorationLevel
  theme: AdventureTheme
  onLoseHeart: () => void
  onAddPoints: (pts: number) => void
  onReachGate: () => void
}

function ExplorationStage({
  level,
  theme,
  onLoseHeart,
  onAddPoints,
  onReachGate,
}: ExploreStageProps) {
  const rows = level.mapRows
  const numRows = rows.length
  const numCols = rows[0].length

  const [pos, setPos] = useState<Pos>(() => findStartPos(rows))
  const [collected, setCollected] = useState<number[]>([])
  const [visited, setVisited] = useState<string[]>(() => {
    const s = findStartPos(rows)
    return [`${s.r},${s.c}`]
  })
  const [banner, setBanner] = useState<{ kind: 'info' | 'relic' | 'warn'; text: string }>({
    kind: 'info',
    text: 'Click any adjacent glowing tile (or use Arrow/WASD keys) to explore, collect all 3 Relics, and reach the Gate!',
  })

  const allRelicsFound = collected.length === 3

  const stepTo = useCallback(
    (nr: number, nc: number) => {
      if (nr < 0 || nr >= numRows || nc < 0 || nc >= numCols) return
      const tile = rows[nr][nc]
      if (tile === '#') {
        playErrorSound()
        setBanner({ kind: 'warn', text: 'Blocked by ancient terrain — find a path around!' })
        return
      }

      if (tile === '~') {
        playErrorSound()
        onLoseHeart()
        setBanner({
          kind: 'warn',
          text: `⚠️ Encountered ${theme.hazardName}! Careful — move around hazards to protect your hearts.`,
        })
        return
      }

      setPos({ r: nr, c: nc })
      setVisited((prev) => {
        const key = `${nr},${nc}`
        return prev.includes(key) ? prev : [...prev, key]
      })

      if (tile === '1' || tile === '2' || tile === '3') {
        const relicIdx = Number(tile) - 1
        if (!collected.includes(relicIdx)) {
          playPickupSound()
          setCollected((prev) => [...prev, relicIdx])
          onAddPoints(50)
          const rObj = level.relics[relicIdx]
          setBanner({
            kind: 'relic',
            text: `${rObj.icon} Discovered ${rObj.name} (+50 pts): ${rObj.fact}`,
          })
          return
        }
      }

      if (tile === 'G') {
        if (collected.length === 3) {
          playVictorySound()
          onReachGate()
          return
        } else {
          playClickSound()
          setBanner({
            kind: 'warn',
            text: `🔒 The Guardian Gate needs all 3 Relics first (${collected.length}/3 collected). Explore to find the rest!`,
          })
          return
        }
      }

      playMoveSound()
    },
    [rows, numRows, numCols, theme.hazardName, collected, level.relics, onLoseHeart, onAddPoints, onReachGate]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      const k = e.key.toLowerCase()
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault()
        stepTo(pos.r - 1, pos.c)
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault()
        stepTo(pos.r + 1, pos.c)
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault()
        stepTo(pos.r, pos.c - 1)
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault()
        stepTo(pos.r, pos.c + 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pos, stepTo])

  const isAdjacent = (r: number, c: number) => Math.abs(r - pos.r) + Math.abs(c - pos.c) === 1

  return (
    <div className="space-y-4">
      {/* Live Historical Discovery Banner */}
      <div
        className={`p-3 rounded-xl text-xs sm:text-sm font-medium border leading-relaxed ${
          banner.kind === 'relic'
            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
            : banner.kind === 'warn'
            ? 'bg-amber-50 border-amber-400 text-amber-950'
            : 'bg-parchment-light border-gold/35 text-royal-indigo/85'
        }`}
      >
        {banner.text}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Interactive Scenic Tile Board */}
        <div className="lg:col-span-2 flex flex-col items-center gap-3">
          <div
            className="grid gap-1.5 p-3 rounded-2xl bg-royal-indigo/95 border-2 border-gold/55 shadow-royal-gold w-full max-w-[540px]"
            style={{ gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))` }}
          >
            {rows.map((rowStr, r) =>
              rowStr.split('').map((cell, c) => {
                const isHero = pos.r === r && pos.c === c
                const adj = isAdjacent(r, c)
                const isRelicTile = cell === '1' || cell === '2' || cell === '3'
                const relicIdx = isRelicTile ? Number(cell) - 1 : -1
                const relicAvailable = isRelicTile && !collected.includes(relicIdx)
                const isWall = cell === '#'
                const isHazard = cell === '~'
                const isGate = cell === 'G'
                const isVisited = visited.includes(`${r},${c}`)

                let tileClass = theme.pathBg
                if (isWall) tileClass = `${theme.wallBg} cursor-not-allowed`
                else if (isHazard) tileClass = `${theme.hazardBg} border-red-400/70`
                else if (isGate) {
                  tileClass = allRelicsFound
                    ? 'bg-emerald-400 ring-2 ring-emerald-200 animate-pulse'
                    : 'bg-amber-200/90 border-amber-500/70'
                } else if (relicAvailable) {
                  tileClass = 'bg-amber-100 ring-2 ring-gold'
                } else if (isVisited && !isHero) {
                  tileClass = 'bg-parchment/75'
                }

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (adj) stepTo(r, c)
                    }}
                    disabled={!adj && !isHero}
                    title={
                      isHero
                        ? 'Your Explorer'
                        : isWall
                        ? 'Impassable terrain'
                        : isHazard
                        ? theme.hazardName
                        : relicAvailable
                        ? level.relics[relicIdx].name
                        : isGate
                        ? allRelicsFound
                          ? 'Enter Unlocked Gate!'
                          : 'Collect all 3 Relics to open Gate'
                        : adj
                        ? 'Click to move here'
                        : ''
                    }
                    className={`aspect-square rounded-xl border border-gold/25 flex flex-col items-center justify-center relative transition-all select-none ${tileClass} ${
                      isHero
                        ? 'ring-2 ring-gold-light scale-105 z-10 bg-gold text-royal-indigo shadow-md'
                        : adj && !isWall
                        ? 'cursor-pointer ring-2 ring-gold/60 hover:scale-105'
                        : 'cursor-default'
                    }`}
                  >
                    {isHero ? (
                      <span className="text-xl sm:text-2xl leading-none">{theme.heroEmoji}</span>
                    ) : isWall ? (
                      <span className="text-base sm:text-lg opacity-85">{theme.wallEmoji}</span>
                    ) : isHazard ? (
                      <span className="text-base sm:text-lg">{theme.hazardEmoji}</span>
                    ) : relicAvailable ? (
                      <span className="text-lg sm:text-xl animate-bounce">{level.relics[relicIdx].icon}</span>
                    ) : isGate ? (
                      <span className="text-lg sm:text-xl">{theme.gateEmoji}</span>
                    ) : isVisited ? (
                      <span className="text-[10px] text-royal-indigo/30 font-bold">•</span>
                    ) : null}

                    {isGate && !isHero && (
                      <span className="absolute bottom-0.5 text-[8px] font-extrabold uppercase tracking-tight px-1 rounded bg-royal-indigo/85 text-parchment">
                        {allRelicsFound ? 'OPEN' : 'GATE'}
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </div>

          {/* Compact D-Pad for touch / mouse convenience */}
          <div className="flex items-center gap-2 text-xs text-royal-indigo/70">
            <span className="font-semibold">Move:</span>
            <button
              type="button"
              onClick={() => stepTo(pos.r, pos.c - 1)}
              className="p-2 rounded-lg bg-parchment-light hover:bg-sandstone-100 border border-gold/40"
              aria-label="Move left"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-royal-indigo" />
            </button>
            <button
              type="button"
              onClick={() => stepTo(pos.r - 1, pos.c)}
              className="p-2 rounded-lg bg-parchment-light hover:bg-sandstone-100 border border-gold/40"
              aria-label="Move up"
            >
              <ArrowUp className="w-3.5 h-3.5 text-royal-indigo" />
            </button>
            <button
              type="button"
              onClick={() => stepTo(pos.r + 1, pos.c)}
              className="p-2 rounded-lg bg-parchment-light hover:bg-sandstone-100 border border-gold/40"
              aria-label="Move down"
            >
              <ArrowDown className="w-3.5 h-3.5 text-royal-indigo" />
            </button>
            <button
              type="button"
              onClick={() => stepTo(pos.r, pos.c + 1)}
              className="p-2 rounded-lg bg-parchment-light hover:bg-sandstone-100 border border-gold/40"
              aria-label="Move right"
            >
              <ArrowRight className="w-3.5 h-3.5 text-royal-indigo" />
            </button>
          </div>
        </div>

        {/* Relics Discovery Side Panel */}
        <div className="heritage-card p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-gold/25 pb-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-royal-indigo flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold-dark" /> Relics ({collected.length}/3)
            </h4>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                allRelicsFound ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {allRelicsFound ? 'Gate Open!' : 'Explore Map'}
            </span>
          </div>

          <div className="space-y-2.5">
            {level.relics.map((relic, idx) => {
              const found = collected.includes(idx)
              return (
                <div
                  key={relic.name}
                  className={`p-2.5 rounded-xl border text-xs transition-all ${
                    found
                      ? 'bg-emerald-50 border-emerald-300 text-royal-indigo'
                      : 'bg-sandstone-50/70 border-gold/25 text-royal-indigo/60'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>{relic.icon}</span>
                    <span className={found ? 'text-emerald-900' : 'text-royal-indigo/75'}>
                      {relic.name}
                    </span>
                    {found && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-auto flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed">
                    {found ? relic.fact : 'Find this relic on the adventure map to uncover its historical story.'}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

interface SequenceStageProps {
  level: SequenceLevel
  onAddPoints: (pts: number) => void
  onSequenceComplete: () => void
}

function SequenceStage({ level, onAddPoints, onSequenceComplete }: SequenceStageProps) {
  const [placedCount, setPlacedCount] = useState(0)
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'ok' | 'err'; text: string }>({
    kind: 'info',
    text: level.prompt,
  })

  const scrambledSteps = SCRAMBLE_ORDER.map((origIdx) => ({
    origIdx,
    step: level.orderedSteps[origIdx],
  }))

  const handlePick = (origIdx: number) => {
    if (origIdx < placedCount) return
    if (origIdx === placedCount) {
      playPickupSound()
      const step = level.orderedSteps[origIdx]
      const nextCount = placedCount + 1
      setPlacedCount(nextCount)
      onAddPoints(40)
      setFeedback({
        kind: 'ok',
        text: `✓ Correct Step! ${step.icon} ${step.detail}`,
      })
      if (nextCount === level.orderedSteps.length) {
        playVictorySound()
      }
    } else {
      playErrorSound()
      setFeedback({
        kind: 'err',
        text: `Not quite! Think carefully about which historical stage comes #${placedCount + 1} in sequence.`,
      })
    }
  }

  const allPlaced = placedCount === level.orderedSteps.length

  return (
    <div className="space-y-4">
      <div
        className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border leading-relaxed ${
          feedback.kind === 'ok'
            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
            : feedback.kind === 'err'
            ? 'bg-amber-50 border-amber-400 text-amber-950'
            : 'bg-parchment-light border-gold/35 text-royal-indigo/85'
        }`}
      >
        {feedback.text}
      </div>

      {/* Placed Chronicle Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {level.orderedSteps.map((step, idx) => {
          const isPlaced = idx < placedCount
          return (
            <div
              key={step.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isPlaced
                  ? 'bg-emerald-50 border-emerald-400 text-royal-indigo shadow-sm'
                  : idx === placedCount
                  ? 'bg-amber-50/90 border-gold border-dashed text-royal-indigo'
                  : 'bg-stone-100/80 border-stone-300 text-royal-indigo/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider mb-1">
                <span className={isPlaced ? 'text-emerald-800' : 'text-gold-dark'}>
                  Stage {idx + 1}
                </span>
                {isPlaced && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </div>
              {isPlaced ? (
                <>
                  <p className="text-xs sm:text-sm font-bold text-royal-indigo">
                    {step.icon} {step.label.replace(/^\d+\.\s*/, '')}
                  </p>
                  <p className="text-[11px] text-royal-indigo/80 mt-1 leading-relaxed">
                    {step.detail}
                  </p>
                </>
              ) : (
                <p className="text-xs italic">
                  {idx === placedCount
                    ? 'Select the matching historical step from the choices below…'
                    : 'Locked until previous stage is placed'}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* Choice Cards (shuffled deterministically, without step numbers!) */}
      {!allPlaced ? (
        <div className="heritage-card p-4 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-royal-indigo/70">
            Choose Stage {placedCount + 1} of 4:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {scrambledSteps
              .filter(({ origIdx }) => origIdx >= placedCount)
              .map(({ origIdx, step }) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handlePick(origIdx)}
                  className="text-left p-3.5 rounded-xl bg-parchment-light hover:bg-royal-indigo hover:text-parchment border border-gold/45 transition-all group space-y-1"
                >
                  <p className="text-xs sm:text-sm font-bold flex items-center gap-2">
                    <span className="text-base">{step.icon}</span>
                    <span>{step.label.replace(/^\d+\.\s*/, '')}</span>
                  </p>
                </button>
              ))}
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSequenceComplete}
            className="heritage-btn-gold py-2.5 px-5 text-xs sm:text-sm font-bold"
          >
            Meet the Level 2 Guardian <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default function HeritageAdventureEngine({ realmId, orderIndex, onComplete }: MiniGameProps) {
  const adventure = getHeritageAdventure(realmId, orderIndex)
  const guide = REALM_GUIDES[realmId]

  const [levelIdx, setLevelIdx] = useState<0 | 1 | 2>(0)
  const [phase, setPhase] = useState<'play' | 'guardian' | 'scroll' | 'victory'>('play')
  const [hearts, setHearts] = useState(3)
  const [score, setScore] = useState(0)
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)
  const [correctGuardians, setCorrectGuardians] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [runKey, setRunKey] = useState(0)

  const currentLevel = adventure.levels[levelIdx]

  const handleLoseHeart = useCallback(() => {
    setHearts((h) => (h <= 1 ? 3 : h - 1))
  }, [])

  const handleAddPoints = useCallback((pts: number) => {
    setScore((s) => s + pts)
  }, [])

  const handleEnterGuardian = useCallback(() => {
    setSelectedChoice(null)
    setPhase('guardian')
  }, [])

  const handleAnswerGuardian = (choiceIdx: number) => {
    if (selectedChoice !== null) return
    setSelectedChoice(choiceIdx)
    const isCorrect = choiceIdx === currentLevel.guardian.correctIndex
    if (isCorrect) {
      playPickupSound()
      setScore((s) => s + 80)
      setCorrectGuardians((c) => c + 1)
    } else {
      playErrorSound()
      setScore((s) => s + 35)
    }
  }

  const handleOpenScroll = () => {
    playVictorySound()
    setPhase('scroll')
  }

  const handleNextLevel = () => {
    playClickSound()
    if (levelIdx < 2) {
      setLevelIdx((prev) => (prev + 1) as 0 | 1 | 2)
      setPhase('play')
      setSelectedChoice(null)
    } else {
      playVictorySound()
      setPhase('victory')
    }
  }

  const handleRestart = () => {
    playClickSound()
    setLevelIdx(0)
    setPhase('play')
    setHearts(3)
    setScore(0)
    setSelectedChoice(null)
    setCorrectGuardians(0)
    setSubmitted(false)
    setRunKey((k) => k + 1)
  }

  const handleFinalClaim = () => {
    if (submitted) return
    setSubmitted(true)
    const normalizedScore = Math.min(100, Math.max(80, Math.round(70 + correctGuardians * 10)))
    onComplete({
      score: normalizedScore,
      notes: `Completed all 3 levels of "${adventure.title}" (${score} adventure pts, ${correctGuardians}/3 Guardian trials mastered).`,
    })
  }

  return (
    <div className="space-y-4 text-royal-indigo">
      {/* Scenic Adventure Header with Historical Backdrop */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-gold/50 shadow-md text-parchment">
        {guide && (
          <img
            src={guide.imageUrl}
            alt={guide.imageCaption}
            className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[1px] scale-105 pointer-events-none"
          />
        )}
        <div className={`relative z-10 bg-gradient-to-r ${adventure.theme.accentBg} bg-opacity-90 p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gold text-royal-indigo">
                  <Compass className="w-3 h-3" /> 3-Level Heritage Adventure
                </span>
                <span className="text-[11px] font-semibold text-parchment/85">
                  {adventure.eraAndLocation}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                {adventure.title}
              </h3>
              <p className="text-xs text-parchment/85 mt-0.5">{adventure.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <div className="flex items-center gap-1 bg-black/30 px-2.5 py-1.5 rounded-lg">
                {Array.from({ length: 3 }, (_, i) => (
                  <Heart
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < hearts ? 'text-rose-400 fill-rose-400' : 'text-white/25'
                    }`}
                  />
                ))}
              </div>
              <div className="bg-black/30 px-3 py-1.5 rounded-lg text-gold-light">
                ★ {score} pts
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart
              </button>
            </div>
          </div>

          {/* 3-Level Visual Roadmap */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/20">
            {adventure.levels.map((lvl, idx) => {
              const cleared = idx < levelIdx || phase === 'victory' || (idx === levelIdx && phase === 'scroll')
              const active = idx === levelIdx && phase !== 'victory'
              return (
                <div
                  key={lvl.title}
                  className={`px-3 py-2 rounded-xl border text-xs transition-all flex items-center justify-between gap-1.5 ${
                    cleared
                      ? 'bg-emerald-500/30 border-emerald-300 text-white'
                      : active
                      ? 'bg-gold text-royal-indigo border-white font-bold shadow-sm'
                      : 'bg-black/25 border-white/15 text-parchment/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-85">
                      Level {lvl.levelNumber}
                    </p>
                    <p className="truncate font-bold">
                      {lvl.title.replace(/^Level \d+\s*·\s*/, '')}
                    </p>
                  </div>
                  {cleared ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-200 flex-shrink-0" />
                  ) : active ? (
                    <Sparkles className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 opacity-60 flex-shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Current Level Subtitle Bar */}
      {phase !== 'victory' && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h4 className="font-display text-lg font-bold text-royal-indigo">
              {currentLevel.title}
            </h4>
            <p className="text-xs text-royal-indigo/70">{currentLevel.subtitle}</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sandstone-100 text-gold-dark border border-gold/35">
            Role: {adventure.heroRole}
          </span>
        </div>
      )}

      {/* PHASE 1: PLAYABLE LEVEL */}
      {phase === 'play' &&
        (currentLevel.kind === 'explore' ? (
          <ExplorationStage
            key={`${adventure.key}-L${levelIdx}-${runKey}`}
            level={currentLevel}
            theme={adventure.theme}
            onLoseHeart={handleLoseHeart}
            onAddPoints={handleAddPoints}
            onReachGate={handleEnterGuardian}
          />
        ) : (
          <SequenceStage
            key={`${adventure.key}-L${levelIdx}-${runKey}`}
            level={currentLevel}
            onAddPoints={handleAddPoints}
            onSequenceComplete={handleEnterGuardian}
          />
        ))}

      {/* PHASE 2: GUARDIAN HISTORICAL ENCOUNTER */}
      {phase === 'guardian' && (
        <div className="heritage-card p-5 sm:p-6 border-2 border-gold space-y-4">
          <div className="flex items-center gap-3 border-b border-gold/25 pb-3">
            <div className="w-12 h-12 rounded-2xl bg-royal-indigo text-2xl flex items-center justify-center border border-gold/50">
              {currentLevel.guardian.guardianIcon}
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-gold-dark">
                Level {currentLevel.levelNumber} Guardian Trial
              </p>
              <h4 className="font-display text-xl font-bold text-royal-indigo">
                {currentLevel.guardian.guardianName}
              </h4>
            </div>
          </div>

          <p className="text-sm text-royal-indigo/85 italic leading-relaxed bg-sandstone-50 p-3.5 rounded-xl border border-gold/25">
            &ldquo;{currentLevel.guardian.dialogue}&rdquo;
          </p>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-royal-indigo">{currentLevel.guardian.question}</p>
            <div className="space-y-2">
              {currentLevel.guardian.choices.map((choice, idx) => {
                const picked = selectedChoice === idx
                const isCorrect = idx === currentLevel.guardian.correctIndex
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={selectedChoice !== null}
                    onClick={() => handleAnswerGuardian(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                      selectedChoice === null
                        ? 'bg-parchment-light border-gold/40 text-royal-indigo hover:bg-royal-indigo hover:text-parchment'
                        : isCorrect
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                        : picked
                        ? 'bg-red-100 border-red-400 text-red-900'
                        : 'bg-white/60 border-stone-200 text-royal-indigo/50'
                    }`}
                  >
                    {selectedChoice !== null && isCorrect ? '✓ ' : selectedChoice !== null && picked ? '✕ ' : ''}
                    {choice}
                  </button>
                )
              })}
            </div>
          </div>

          {selectedChoice !== null && (
            <div className="space-y-3 pt-1">
              <div
                className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                  selectedChoice === currentLevel.guardian.correctIndex
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50 border-amber-300 text-royal-indigo'
                }`}
              >
                <strong className="block mb-1">
                  {selectedChoice === currentLevel.guardian.correctIndex
                    ? '✓ Masterful Answer! (+80 Adventure pts)'
                    : 'Historical Insight (+35 Adventure pts):'}
                </strong>
                {currentLevel.guardian.explanation}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleOpenScroll}
                  className="heritage-btn-gold py-2.5 px-5 text-xs sm:text-sm font-bold"
                >
                  <ScrollText className="w-4 h-4" />
                  Unlock Level {currentLevel.levelNumber} History &amp; Culture Scroll →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: LEVEL CLEARED — RICH HISTORY & CULTURE KNOWLEDGE SCROLL */}
      {phase === 'scroll' && (
        <div className="heritage-card p-6 border-2 border-emerald-500/70 bg-gradient-to-br from-parchment-light via-emerald-50/40 to-amber-50/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/30 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
                  ✓ Level {currentLevel.levelNumber} Passed · Knowledge Unlocked!
                </p>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-royal-indigo">
                  {currentLevel.knowledgeScroll.headline}
                </h4>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-gold/20 text-gold-dark border border-gold/40">
              {currentLevel.knowledgeScroll.eraTag}
            </span>
          </div>

          <p className="text-sm text-royal-indigo/85 leading-relaxed">
            {currentLevel.knowledgeScroll.summary}
          </p>

          <div className="p-4 rounded-xl bg-parchment border border-gold/30 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
              Key History &amp; Culture Takeaways from Level {currentLevel.levelNumber}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-royal-indigo/85">
              {currentLevel.knowledgeScroll.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleNextLevel}
              className="heritage-btn-gold py-2.5 px-6 text-sm font-bold"
            >
              {levelIdx < 2 ? (
                <>
                  Advance to Level {levelIdx + 2} <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Trophy className="w-4 h-4" /> Complete Adventure &amp; View Full Chronicle
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* PHASE 4: GRAND 3-LEVEL VICTORY CHRONICLE */}
      {phase === 'victory' && (
        <div className="heritage-card p-6 border-2 border-gold bg-gradient-to-br from-amber-50/70 via-parchment-light to-emerald-50/60 space-y-5">
          <div className="text-center space-y-2 border-b border-gold/30 pb-4">
            <Trophy className="w-12 h-12 text-gold mx-auto" />
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
              All 3 Adventure Levels Conquered!
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-royal-indigo">
              {adventure.title} — Mastered
            </h3>
            <div className="flex items-center justify-center flex-wrap gap-2 text-xs font-bold pt-1">
              <span className="px-3 py-1 rounded-full bg-gold/25 text-gold-dark border border-gold/40">
                Adventure Score: {score} pts
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                Guardians Mastered: {correctGuardians}/3
              </span>
            </div>
          </div>

          {/* Complete 3-Level Knowledge Summary */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-royal-indigo/70 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-gold-dark" /> Your Complete 3-Level History &amp; Culture Chronicle
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {adventure.levels.map((lvl) => (
                <div
                  key={lvl.title}
                  className="p-3.5 rounded-xl bg-parchment border border-gold/35 space-y-1.5"
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    ✓ Level {lvl.levelNumber} · {lvl.knowledgeScroll.eraTag}
                  </span>
                  <h5 className="font-display text-sm font-bold text-royal-indigo">
                    {lvl.knowledgeScroll.headline}
                  </h5>
                  <p className="text-[11px] text-royal-indigo/80 leading-relaxed">
                    {lvl.knowledgeScroll.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="heritage-btn-ghost py-2.5 px-4 text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Play Adventure Again
            </button>
            <button
              type="button"
              disabled={submitted}
              onClick={handleFinalClaim}
              className="heritage-btn-gold py-2.5 px-6 text-sm font-bold"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitted ? 'XP & Chronicle Saved!' : 'Claim XP, Shards & Save to Database'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
