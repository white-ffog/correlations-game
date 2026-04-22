import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Plus, UserCircle, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { GameCard } from '@/components/GameCard'
import { Avatar } from '@/components/ui/Avatar'
import { formatHMS } from '@/utils/time'

export function Home() {
  const navigate = useNavigate()
  const { profile, games } = useAppStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [importing, setImporting] = useState(false)

  const totalHits = games.reduce((a, g) => a + g.totalHits, 0)
  const totalMisses = games.reduce((a, g) => a + g.totalMisses, 0)
  const totalTime = (profile?.totalAppTimeMs ?? 0) + games.reduce((a, g) => a + g.totalTimeMs, 0)

  async function handleFile(file: File) {
    if (!file.name.endsWith('.txt')) return
    setImporting(true)
    const text = await file.text()
    const name = file.name.replace(/\.txt$/, '')
    await useAppStore.getState().importGame(name, text)
    setImporting(false)
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Accent glow top decoration */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex-1 max-w-2xl w-full mx-auto px-4 py-8 flex flex-col gap-6">

        {/* ── Profile Header ── */}
        <motion.div
          className="card p-5 flex items-center gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            onClick={() => navigate('/profile/edit')}
            className="flex-shrink-0 hover:opacity-80 transition-opacity"
            title="Editar perfil"
          >
            <Avatar name={profile?.name ?? 'Jogador'} size="lg" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-ink truncate">{profile?.name ?? 'Jogador'}</h1>
              <button
                onClick={() => navigate('/profile/edit')}
                className="text-ink-muted hover:text-accent transition-colors"
                title="Editar perfil"
              >
                <UserCircle size={15} />
              </button>
            </div>
            {profile?.bio && (
              <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">{profile.bio}</p>
            )}

            {/* Global stats row */}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Clock size={12} className="text-accent" />
                <span className="font-mono">{formatHMS(totalTime)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-ok">
                <CheckCircle2 size={12} />
                <span className="font-mono">{totalHits}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-fail">
                <XCircle size={12} />
                <span className="font-mono">{totalMisses}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Section title + import button ── */}
        <div className="flex items-center justify-between">
          <div>
            <p className="label">Meus jogos</p>
            <p className="text-xs text-ink-muted mt-0.5">{games.length} jogo{games.length !== 1 ? 's' : ''}</p>
          </div>

          <button
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            className="flex items-center gap-2 btn-primary text-sm"
          >
            <Plus size={15} />
            Importar .txt
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt"
            className="hidden"
            onChange={onFileChange}
          />
        </div>

        {/* ── Drop zone (shown when no games) or inline hint ── */}
        {games.length === 0 && (
          <motion.div
            className={`border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4 transition-colors cursor-pointer ${
              dragOver
                ? 'border-accent bg-accent-glow'
                : 'border-ink-faint/40 hover:border-ink-faint/70'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, delay: 0.1 }}
          >
            <Upload size={32} className="text-ink-faint" />
            <div className="text-center">
              <p className="text-ink-muted text-sm font-medium">Arraste um arquivo .txt aqui</p>
              <p className="text-ink-faint text-xs mt-1">ou clique para selecionar</p>
            </div>
            <div className="text-xs text-ink-faint font-mono bg-surface-3 rounded-xl px-4 py-2 leading-relaxed text-center">
              <span className="text-accent">"pergunta"</span> {'->'} <span className="text-accent">"resposta"</span><br />
              <span className="text-accent">"a"</span> {'<->'} <span className="text-accent">"b"</span>
            </div>
          </motion.div>
        )}

        {/* ── Drop overlay when dragging over existing list ── */}
        {games.length > 0 && (
          <div
            className={`fixed inset-0 z-40 transition-opacity pointer-events-none ${dragOver ? 'opacity-100' : 'opacity-0'}`}
            style={{ background: 'rgba(10,10,15,0.7)', backdropFilter: 'blur(4px)' }}
          />
        )}
        {games.length > 0 && (
          <div
            className="fixed inset-0 z-40"
            style={{ pointerEvents: dragOver ? 'auto' : 'none' }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <AnimatePresence>
              {dragOver && (
                <motion.div
                  className="absolute inset-4 rounded-3xl border-2 border-dashed border-accent flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="text-center">
                    <Upload size={40} className="text-accent mx-auto mb-3" />
                    <p className="text-accent font-semibold">Solte para importar</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── Game list ── */}
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {games.map((game, i) => (
              <GameCard key={game.id} game={game} index={i} />
            ))}
          </AnimatePresence>

          {importing && (
            <div className="card p-4 flex items-center gap-3 text-sm text-ink-muted animate-pulse">
              <div className="w-4 h-4 rounded-full border-2 border-ink-faint border-t-accent animate-spin" />
              Importando jogo...
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-ink-faint mt-auto pt-4 font-mono tracking-wider">
          correlations game · offline first
        </p>
      </div>
    </div>
  )
}
