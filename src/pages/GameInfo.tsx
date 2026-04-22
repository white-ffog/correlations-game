import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Clock, Target, Zap, TrendingUp } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { formatHMS, formatSecs, avg } from '@/utils/time'
import type { CompareMode } from '@/types'

const COMPARE_OPTIONS: { value: CompareMode; label: string; desc: string }[] = [
  {
    value: 'strict',
    label: 'Estrito',
    desc: 'Comparação exata. "Water" ≠ "water".',
  },
  {
    value: 'trim',
    label: 'Trim + Case',
    desc: 'Ignora maiúsculas e espaços nas bordas.',
  },
  {
    value: 'fuzzy',
    label: 'Fuzzy',
    desc: 'Tolera pequenos erros de digitação (Levenshtein ≤20%).',
  },
]

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-ink-muted">
        {icon}
        <span className="text-xs label">{label}</span>
      </div>
      <p className="text-xl font-bold text-ink font-mono">{value}</p>
    </div>
  )
}

export function GameInfo() {
  const { gameId } = useParams<{ gameId: string }>()
  const navigate = useNavigate()
  const { games, setComparisonMode, resetGameStats } = useAppStore()
  const [resetOpen, setResetOpen] = useState(false)

  const game = games.find((g) => g.id === gameId)
  if (!game) {
    navigate('/')
    return null
  }

  // Flatten all response times for global stats
  const allTimes = game.stats.flatMap((s) => s.responseTimes)
  const avgTime = avg(allTimes)
  const minTime = allTimes.length ? Math.min(...allTimes) : 0
  const maxTime = allTimes.length ? Math.max(...allTimes) : 0
  const accuracy =
    game.totalHits + game.totalMisses > 0
      ? Math.round((game.totalHits / (game.totalHits + game.totalMisses)) * 100)
      : 0

  // Per-correlation records — best response time
  const corrRecords = game.correlations.map((corr) => {
    const stat = game.stats.find((s) => s.correlationId === corr.id)
    const best = stat?.responseTimes.length
      ? Math.min(...stat.responseTimes)
      : null
    return { corr, stat, best }
  })

  async function handleReset() {
    await resetGameStats(game!.id)
    setResetOpen(false)
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-accent/8 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl w-full mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Header */}
        <motion.div
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Voltar</span>
          </button>

          <button
            onClick={() => setResetOpen(true)}
            className="flex items-center gap-1.5 btn-danger text-xs"
          >
            <RotateCcw size={13} />
            Zerar estatísticas
          </button>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <p className="label">Estatísticas</p>
          <h1 className="text-2xl font-bold text-ink mt-1 truncate">{game.name}</h1>
          <p className="text-xs text-ink-muted mt-1 font-mono">{game.correlations.length} correlações</p>
        </motion.div>

        {/* Global stats grid */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard
            icon={<Clock size={14} />}
            label="Tempo total"
            value={formatHMS(game.totalTimeMs)}
          />
          <StatCard
            icon={<Target size={14} />}
            label="Precisão"
            value={`${accuracy}%`}
          />
          <StatCard
            icon={<Zap size={14} />}
            label="Acertos"
            value={String(game.totalHits)}
          />
          <StatCard
            icon={<TrendingUp size={14} />}
            label="Erros"
            value={String(game.totalMisses)}
          />
        </motion.div>

        {/* Response time stats */}
        {allTimes.length > 0 && (
          <motion.div
            className="card p-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <p className="label mb-4">Tempo de resposta</p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Média', val: formatSecs(avgTime) },
                { label: 'Mínimo', val: formatSecs(minTime) },
                { label: 'Máximo', val: formatSecs(maxTime) },
              ].map(({ label, val }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="text-xs text-ink-muted">{label}</span>
                  <span className="text-lg font-bold text-ink font-mono">{val}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Comparison mode (Insertion only) */}
        <motion.div
          className="card p-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
        >
          <p className="label mb-1">Modo de comparação</p>
          <p className="text-xs text-ink-muted mb-4">Aplica-se apenas ao modo Insertion.</p>

          <div className="flex flex-col gap-2">
            {COMPARE_OPTIONS.map((opt) => {
              const active = game.comparisonMode === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => setComparisonMode(game.id, opt.value)}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-150 ${
                    active
                      ? 'border-accent/60 bg-accent-glow'
                      : 'border-ink-faint/40 hover:border-ink-faint/70 hover:bg-surface-3'
                  }`}
                >
                  {/* Radio dot */}
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${
                    active ? 'border-accent' : 'border-ink-faint'
                  }`}>
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-accent" />}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${active ? 'text-accent' : 'text-ink'}`}>
                      {opt.label}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Per-correlation records */}
        <motion.div
          className="card p-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
        >
          <p className="label mb-4">Registros por correlação</p>

          {corrRecords.length === 0 && (
            <p className="text-sm text-ink-muted text-center py-6">Nenhuma resposta registrada ainda.</p>
          )}

          <div className="flex flex-col divide-y divide-ink-faint/20">
            {corrRecords.map(({ corr, stat, best }) => (
              <div key={corr.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink font-mono truncate">
                    <span className="text-ink-muted">"</span>{corr.prompt}<span className="text-ink-muted">"</span>
                    <span className="text-ink-faint mx-2">→</span>
                    <span className="text-ink-muted">"</span>{corr.answer}<span className="text-ink-muted">"</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0 text-xs font-mono">
                  {stat && (
                    <>
                      <span className="text-ok">{stat.hits}✓</span>
                      <span className="text-fail">{stat.misses}✗</span>
                    </>
                  )}
                  {best !== null ? (
                    <span className="text-accent">{formatSecs(best)}</span>
                  ) : (
                    <span className="text-ink-faint">—</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>

      {/* Reset confirm dialog */}
      <ConfirmDialog
        open={resetOpen}
        title="Zerar estatísticas"
        description={`Todo o histórico de "${game.name}" será apagado: tempo, acertos, erros e recordes. Deseja continuar?`}
        confirmLabel="Zerar tudo"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
        danger
      />
    </div>
  )
}
