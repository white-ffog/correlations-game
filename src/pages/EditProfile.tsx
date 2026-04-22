import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Camera, Save, Trash2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { db } from '@/db/database'

export function EditProfile() {
  const navigate = useNavigate()
  const { profile, saveProfile } = useAppStore()

  const [name, setName] = useState(profile?.name ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null)
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)

  // Load existing avatar blob into preview
  useEffect(() => {
    let url: string
    db.profile.get(1).then((p) => {
      if (p?.avatarBlob) {
        url = URL.createObjectURL(p.avatarBlob)
        setPreviewUrl(url)
      }
    })
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    // Revoke old preview
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setPendingBlob(file)
    setRemoveAvatar(false)
    e.target.value = ''
  }

  function handleRemoveAvatar() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setPendingBlob(null)
    setRemoveAvatar(true)
  }

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)

    const updates: Parameters<typeof saveProfile>[0] = {
      name: name.trim(),
      bio: bio.trim(),
    }

    if (pendingBlob) {
      updates.avatarBlob = pendingBlob
    } else if (removeAvatar) {
      updates.avatarBlob = undefined
    }

    await saveProfile(updates)
    setSaving(false)
    setSaved(true)
    setTimeout(() => navigate('/'), 800)
  }

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Glow decoration */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-lg w-full mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Back button */}
        <motion.button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-ink-muted hover:text-ink transition-colors w-fit"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft size={16} />
          <span className="text-sm">Voltar</span>
        </motion.button>

        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <p className="label">Editar perfil</p>
          <h1 className="text-2xl font-bold text-ink mt-1">Suas informações</h1>
        </motion.div>

        {/* Avatar editor */}
        <motion.div
          className="card p-6 flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Avatar preview */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-accent/30 flex items-center justify-center bg-accent-glow">
              {previewUrl ? (
                <img src={previewUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-accent">{initials || '?'}</span>
              )}
            </div>

            {/* Camera overlay */}
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute inset-0 rounded-full bg-surface-0/60 opacity-0 group-hover:opacity-100
                         flex items-center justify-center transition-opacity"
              title="Alterar foto"
            >
              <Camera size={22} className="text-white" />
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 text-xs btn-ghost"
            >
              <Camera size={13} />
              Alterar foto
            </button>

            {previewUrl && (
              <button
                onClick={handleRemoveAvatar}
                className="flex items-center gap-1.5 text-xs btn-danger"
              >
                <Trash2 size={13} />
                Remover
              </button>
            )}
          </div>
        </motion.div>

        {/* Form fields */}
        <motion.div
          className="card p-6 flex flex-col gap-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          {/* Name */}
          <div className="flex flex-col gap-2">
            <label className="label" htmlFor="profile-name">Nome</label>
            <input
              id="profile-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              maxLength={50}
            />
            <p className="text-xs text-ink-faint text-right font-mono">{name.length}/50</p>
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-2">
            <label className="label" htmlFor="profile-bio">Bio</label>
            <textarea
              id="profile-bio"
              className="input resize-none min-h-[90px] leading-relaxed"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Uma frase sobre você..."
              maxLength={160}
            />
            <p className="text-xs text-ink-faint text-right font-mono">{bio.length}/160</p>
          </div>
        </motion.div>

        {/* Save button */}
        <motion.div
          className="flex gap-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button onClick={() => navigate('/')} className="btn-ghost flex-1">
            Cancelar
          </button>

          <button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {saving ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : saved ? (
              <>✓ Salvo!</>
            ) : (
              <>
                <Save size={15} />
                Salvar
              </>
            )}
          </button>
        </motion.div>
      </div>
    </div>
  )
}
