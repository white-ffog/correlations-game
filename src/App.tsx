import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Home } from '@/pages/Home'
import { GameInfo } from '@/pages/GameInfo'
import { EditProfile } from '@/pages/EditProfile'
import { Gameplay } from '@/pages/Gameplay'

function LoadingScreen() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-4">
      <div className="w-8 h-8 rounded-full border-2 border-ink-faint border-t-accent animate-spin" />
      <p className="text-ink-muted text-sm font-mono tracking-wider">carregando...</p>
    </div>
  )
}

export default function App() {
  const { init, isLoaded } = useAppStore()

  useEffect(() => {
    init()
  }, [init])

  if (!isLoaded) return <LoadingScreen />

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/:gameId/info" element={<GameInfo />} />
        <Route path="/game/:gameId/play/:mode" element={<Gameplay />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
