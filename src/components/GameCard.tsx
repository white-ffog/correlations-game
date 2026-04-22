import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Play, Info, Pencil, Trash2, Download, Keyboard, List,
  ChevronRight,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { serializeTxt, downloadTxt } from '@/utils/export'
import type { Game } from '@/types'

interface GameCardProps {
  game: Game
  index: number
}

export function GameCard({ game, index }: GameCardProps) {
  const navigate = useNavigate()
  const { updateGameRaw, deleteGame } = useAppStore()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editTxt, setEditTxt] = useState(game.rawTxt)

  const accuracy =
    game.totalHits + game.totalMisses > 0
      ? Math.round((game.totalHits / (game.totalHits + game.totalMisses)) * 100)
      : null

  const canSelection = game.correlations.length >= 2

  function handleSaveEdit() {
    updateGameRaw(game.id, editTxt)
    setEditOpen(false)
  }

  function handleDelete() {
    deleteGame(game.id)
    setDeleteOpen(false)
  }

  function handleDownload() {
    const txt = serializeTxt(game.correlations)
    downloadTxt(game.name, txt)
  }

  return (
    <>
      <motion.div
        className="card p-5 flex flex-col gap-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06, duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Top row: name + info button */}
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-ink truncate">{game.name}</h3>
            <p className="text-xs text-ink-muted mt-0.5 font-mono">
              {game.correlations.length} correlações
              {accuracy !== null && (
                <span className="ml-2 text-accent">{accuracy}% precisão</span>
              )}
            </p>
          </div>

          <button
            onClick={() => navigate(`/game/${game.id}/info`)}
            className="flex items-center gap-1 text-xs text-ink-muted hover:text-accent transition-colors px-2 py-1 rounded-lg hover:bg-surface-4"
          >
            <Info size={13} />
            <span>stats</span>
            <ChevronRight size={12} />
          </button>
        </div>

        {/* Action buttons row */}
        <div className="flex flex-wrap gap-2">
          {/* Play buttons */}
          <button
            onClick={() => navigate(`/game/${game.id}/play/insertion`)}
            className="flex items-center gap-1.5 bg-accent hover:bg-accent-dim text-white text-xs font-medium rounded-lg px-3 py-1.5 transition-colors"
          >
            <Keyboard size={13} />
            Insertion
          </button>

          <button
            onClick={() => navigate(`/game/${game.id}/play/selection`)}
            disabled={!canSelection}
            title={!canSelection ? 'Mínimo 2 correlações para habilitar' : undefined}
            className="flex items-center gap-1.5 border border-accent/40 hover:border-accent/70 text-accent hover:bg-accent-glow text-xs font-medium rounded-lg px-3 py-1.5 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <List size={13} />
            Selection
          </button>

          <div className="flex-1" />

          {/* Secondary actions */}
          <button
            onClick={() => { setEditTxt(game.rawTxt); setEditOpen(true) }}
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-4 rounded-lg transition-colors"
            title="Editar"
          >
            <Pencil size={14} />
          </button>

          <button
            onClick={handleDownload}
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-4 rounded-lg transition-colors"
            title="Baixar .txt"
          >
            <Download size={14} />
          </button>

          <button
            onClick={() => setDeleteOpen(true)}
            className="p-1.5 text-fail/60 hover:text-fail hover:bg-fail/10 rounded-lg transition-colors"
            title="Deletar jogo"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </motion.div>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={`Editar: ${game.name}`} maxWidth="max-w-2xl">
        <p className="text-xs text-ink-muted mb-3 font-mono">
          Use <code className="text-accent">"a" -&gt; "b"</code> ou <code className="text-accent">"a" &lt;-&gt; "b"</code> por linha.
        </p>
        <textarea
          value={editTxt}
          onChange={(e) => setEditTxt(e.target.value)}
          className="input min-h-[280px] resize-y font-mono text-xs leading-relaxed"
          spellCheck={false}
        />
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={() => setEditOpen(false)} className="btn-ghost">Cancelar</button>
          <button onClick={handleSaveEdit} className="btn-primary text-sm">Salvar</button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteOpen}
        title="Deletar jogo"
        description={`"${game.name}" e todas as suas estatísticas serão removidos permanentemente. Esta ação não pode ser desfeita.`}
        confirmLabel="Deletar"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        danger
      />
    </>
  )
}
