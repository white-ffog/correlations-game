import { useEffect, useRef, useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import { useAppStore } from '@/store/useAppStore'
import { checkAnswer } from '@/utils/compare'
import { formatHMS, formatMS } from '@/utils/time'
import { useElapsedMs } from '@/hooks/useTimer'
import { db } from '@/db/database'
import type { FeedbackState } from '@/types'

// ─── Sub-components ────────────────────────────────────────────────────────────

function StatChip({ label, value, accent }: { label: string; value: string | number; accent?: 'ok' | 'fail' }) {
  const colorMap = { ok: 'text-ok', fail: 'text-fail' }
  return (
    <div className="stat-badge">
      <span className={`val ${accent ? colorMap[accent] : ''}`}>{value}</span>
      <span className="lbl">{label}</span>
    </div>
  )
}

function Divider() {
  return <div className="w-px h-8 bg-ink-faint/30" />
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function Gameplay() {
  const { gameId, mode } = useParams<{ gameId: string; mode: 'insertion' | 'selection' }>()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const sessionStartRef = useRef<number>(Date.now())

  // Store hooks
  const {
    current,
    choices,
    sessionHits,
    sessionMisses,
    questionStartMs,
    allCorrelations,
    startSession,
    nextQuestion,
    endSession,
  } = useGameStore()
  const { games, recordAnswer } = useAppStore()

  const game = games.find((g) => g.id === gameId)

  // Local UI state
  const [feedback, setFeedback] = useState<FeedbackState>('idle')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [ending, setEnding] = useState(false)

  const elapsed = useElapsedMs(sessionStartRef.current)

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!game || !mode) { navigate('/'); return }
    sessionStartRef.current = Date.now()
    startSession(game.id, game.correlations, mode)
    return () => { endSession() }
  }, [gameId]) // eslint-disable-line

  // ── Auto-focus on insertion mode ──────────────────────────────────────────
  useEffect(() => {
    if (mode === 'insertion' && feedback === 'idle') {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [current, feedback, mode])

  // ── Core answer handler ───────────────────────────────────────────────────
  const handleAnswer = useCallback((userInput: string) => {
    if (!current || !game || feedback !== 'idle') return

    const responseTimeMs = Date.now() - (questionStartMs ?? Date.now())
    const isCorrect = checkAnswer(userInput, current.answer, game.comparisonMode)

    setFeedback(isCorrect ? 'correct' : 'wrong')
    setCorrectAnswer(current.answer)
    if (isCorrect) setHits((h) => h + 1)
    else setMisses((m) => m + 1)

    recordAnswer(game.id, current.id, isCorrect, responseTimeMs)

    // Auto-advance after 1.5 s
    setTimeout(() => {
      setFeedback('idle')
      setSelectedIdx(null)
      nextQuestion()
    }, 1500)
  }, [current, game, feedback, questionStartMs, recordAnswer, nextQuestion])

  // ── Insertion submit ──────────────────────────────────────────────────────
  const handleSubmitInsertion = useCallback(() => {
    const val = inputRef.current?.value ?? ''
    if (!val.trim()) return
    handleAnswer(val)
    if (inputRef.current) inputRef.current.value = ''
  }, [handleAnswer])

  // ── Selection pick ────────────────────────────────────────────────────────
  const handlePickChoice = useCallback((choice: string, idx: number) => {
    if (feedback !== 'idle') return
    setSelectedIdx(idx)
    handleAnswer(choice)
  }, [feedback, handleAnswer])

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept while typing in the input
      if (document.activeElement === inputRef.current) {
        if (e.key === 'Enter') { e.preventDefault(); handleSubmitInsertion() }
        return
      }

      if (mode === 'selection') {
        if (e.key >= '1' && e.key <= '5') {
          const idx = parseInt(e.key) - 1
          if (choices && choices[idx] !== undefined) handlePickChoice(choices[idx], idx)
        }
        if (e.key === 'Enter' && feedback !== 'idle') {
          setFeedback('idle')
          setSelectedIdx(null)
          nextQuestion()
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [mode, choices, feedback, handleSubmitInsertion, handlePickChoice, nextQuestion])

  // ── End session ───────────────────────────────────────────────────────────
  async function handleEndSession() {
    setEnding(true)
    const sessionMs = Date.now() - sessionStartRef.current

    if (game) {
      // Add session time to app total and game total
      await useAppStore.getState().addAppTime(sessionMs)
      const updatedTotal = game.totalTimeMs + sessionMs
      await db.games.update(game.id, { totalTimeMs: updatedTotal })
      useAppStore.setState((s) => ({
        games: s.games.map((g) =>
          g.id === game.id ? { ...g, totalTimeMs: updatedTotal } : g
        ),
      }))
    }

    endSession()
    navigate('/')
  }

  // ── Guard ─────────────────────────────────────────────────────────────────
  if (!game) return null
  if (!current) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-ink-faint border-t-accent animate-spin" />
      </div>
    )
  }

  // ── Progress within cycle ─────────────────────────────────────────────────
  const total = allCorrelations.length
  const remaining = useGameStore.getState().deck?.length ?? 0
  const done = total - remaining
  const progress = total > 0 ? done / total : 0

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl w-full mx-auto px-4 py-6 flex flex-col gap-5 flex-1">

        {/* ── Session header ── */}
        <motion.div
          className="card px-4 py-3 flex items-center gap-3 flex-wrap"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <StatChip label="sessão" value={formatMS(elapsed)} />
          <Divider />
          <StatChip label="acertos" value={hits} accent="ok" />
          <StatChip label="erros" value={misses} accent="fail" />
          <Divider />
          <StatChip label="hist. ✓" value={game.totalHits} />
          <StatChip label="hist. ✗" value={game.totalMisses} />
          <Divider />
          <StatChip label="tempo total" value={formatHMS(game.totalTimeMs)} />

          <button
            onClick={handleEndSession}
            disabled={ending}
            className="ml-auto flex items-center gap-1.5 text-xs btn-danger"
          >
            <X size={13} />
            {ending ? 'Encerrando...' : 'Encerrar'}
          </button>
        </motion.div>

        {/* ── Progress bar ── */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1 bg-ink-faint/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent rounded-full"
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs text-ink-faint font-mono flex-shrink-0">
            {done}/{total}
          </span>
        </div>

        {/* ── Game card ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="card p-6 flex flex-col gap-6 flex-1"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Mode badge */}
            <div className="flex items-center justify-between">
              <span className="label">{mode === 'insertion' ? 'Insertion' : 'Selection'}</span>
              <span className="text-xs text-ink-faint font-mono">
                {mode === 'selection' ? 'Teclas 1–5 · Enter' : 'Enter para confirmar'}
              </span>
            </div>

            {/* Prompt */}
            <div>
              <p className="text-xs text-ink-muted mb-2">Pergunta</p>
              <motion.p
                className="text-3xl sm:text-4xl font-bold text-ink font-mono leading-tight"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 }}
              >
                {current.prompt}
              </motion.p>
            </div>

            {/* ── INSERTION MODE ── */}
            {mode === 'insertion' && (
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  className="input flex-1 text-base"
                  placeholder="Digite a resposta..."
                  disabled={feedback !== 'idle'}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
                <button
                  onClick={handleSubmitInsertion}
                  disabled={feedback !== 'idle'}
                  className="btn-primary flex items-center gap-2"
                >
                  Confirmar
                  <ArrowRight size={15} />
                </button>
              </div>
            )}

            {/* ── SELECTION MODE ── */}
            {mode === 'selection' && choices && (
              <div className="flex flex-col gap-2">
                {choices.map((choice, i) => {
                  const isCorrectChoice = choice === current.answer
                  const isSelected = selectedIdx === i

                  let cls = 'flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer w-full'

                  if (feedback === 'idle') {
                    cls += ' border-ink-faint/40 hover:border-accent/50 hover:bg-accent-glow text-ink'
                  } else {
                    if (isCorrectChoice) {
                      cls += ' border-ok/60 bg-ok/10 text-ok'
                    } else if (isSelected && !isCorrectChoice) {
                      cls += ' border-fail/60 bg-fail/10 text-fail'
                    } else {
                      cls += ' border-ink-faint/20 text-ink-faint opacity-50'
                    }
                  }

                  return (
                    <motion.button
                      key={choice}
                      className={cls}
                      onClick={() => handlePickChoice(choice, i)}
                      disabled={feedback !== 'idle'}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      {/* Key badge */}
                      <span className={`w-6 h-6 flex-shrink-0 flex items-center justify-center rounded border text-xs font-mono font-medium ${
                        feedback !== 'idle' && isCorrectChoice
                          ? 'border-ok/60 text-ok'
                          : feedback !== 'idle' && isSelected
                          ? 'border-fail/60 text-fail'
                          : 'border-current opacity-50'
                      }`}>
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium">{choice}</span>

                      {/* Feedback icon */}
                      {feedback !== 'idle' && isCorrectChoice && (
                        <CheckCircle2 size={15} className="ml-auto text-ok" />
                      )}
                      {feedback !== 'idle' && isSelected && !isCorrectChoice && (
                        <XCircle size={15} className="ml-auto text-fail" />
                      )}
                    </motion.button>
                  )
                })}
              </div>
            )}

            {/* ── Feedback bar ── */}
            <AnimatePresence>
              {feedback !== 'idle' && (
                <motion.div
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm font-medium ${
                    feedback === 'correct'
                      ? 'bg-ok/10 border-ok/40 text-ok'
                      : 'bg-fail/10 border-fail/40 text-fail'
                  }`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                >
                  {feedback === 'correct' ? (
                    <>
                      <CheckCircle2 size={16} className="flex-shrink-0" />
                      <span>Correto!</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={16} className="flex-shrink-0" />
                      <span>
                        Errado — resposta:{' '}
                        <span className="font-mono">{correctAnswer}</span>
                      </span>
                    </>
                  )}

                  <button
                    onClick={() => {
                      setFeedback('idle')
                      setSelectedIdx(null)
                      nextQuestion()
                    }}
                    className="ml-auto flex items-center gap-1 text-xs border border-current/50 rounded-lg px-2 py-1 hover:bg-current/10 transition-colors"
                  >
                    Próxima <ArrowRight size={11} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
