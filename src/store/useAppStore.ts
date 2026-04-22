import { create } from 'zustand'
import { db } from '@/db/database'
import { parseTxt } from '@/utils/parser'
import { v4 as uuidv4 } from 'uuid'
import type { Game, UserProfile, CorrelationStat, CompareMode } from '@/types'

// ── State shape ───────────────────────────────────────────────────────────────

interface AppState {
  profile: UserProfile | null
  games: Game[]
  isLoaded: boolean

  // Init
  init: () => Promise<void>

  // Profile
  saveProfile: (data: Partial<Omit<UserProfile, 'id'>>) => Promise<void>
  addAppTime: (ms: number) => Promise<void>

  // Games
  importGame: (name: string, rawTxt: string) => Promise<void>
  updateGameRaw: (gameId: string, rawTxt: string) => Promise<void>
  deleteGame: (gameId: string) => Promise<void>
  setComparisonMode: (gameId: string, mode: CompareMode) => Promise<void>

  // Stats
  recordAnswer: (
    gameId: string,
    correlationId: string,
    correct: boolean,
    responseTimeMs: number
  ) => Promise<void>
  resetGameStats: (gameId: string) => Promise<void>
}

const DEFAULT_PROFILE: UserProfile = {
  id: 1,
  name: 'Jogador',
  bio: '',
  totalAppTimeMs: 0,
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => ({
  profile: null,
  games: [],
  isLoaded: false,

  // ── Init ──────────────────────────────────────────────────────────────────
  async init() {
    const [profile, games] = await Promise.all([
      db.profile.get(1),
      db.games.toArray(),
    ])

    if (!profile) await db.profile.add(DEFAULT_PROFILE)

    set({
      profile: profile ?? DEFAULT_PROFILE,
      games,
      isLoaded: true,
    })
  },

  // ── Profile ───────────────────────────────────────────────────────────────
  async saveProfile(data) {
    const current = get().profile ?? DEFAULT_PROFILE
    const updated: UserProfile = { ...current, ...data }
    await db.profile.put(updated)
    set({ profile: updated })
  },

  async addAppTime(ms) {
    const current = get().profile ?? DEFAULT_PROFILE
    const updated = { ...current, totalAppTimeMs: current.totalAppTimeMs + ms }
    await db.profile.put(updated)
    set({ profile: updated })
  },

  // ── Games ─────────────────────────────────────────────────────────────────
  async importGame(name, rawTxt) {
    const correlations = parseTxt(rawTxt)
    const game: Game = {
      id: uuidv4(),
      name,
      rawTxt,
      correlations,
      comparisonMode: 'strict',
      totalTimeMs: 0,
      totalHits: 0,
      totalMisses: 0,
      stats: [],
    }
    await db.games.add(game)
    set((s) => ({ games: [...s.games, game] }))
  },

  async updateGameRaw(gameId, rawTxt) {
    const correlations = parseTxt(rawTxt)
    await db.games.update(gameId, { rawTxt, correlations })
    set((s) => ({
      games: s.games.map((g) =>
        g.id === gameId ? { ...g, rawTxt, correlations } : g
      ),
    }))
  },

  async deleteGame(gameId) {
    await db.games.delete(gameId)
    set((s) => ({ games: s.games.filter((g) => g.id !== gameId) }))
  },

  async setComparisonMode(gameId, mode) {
    await db.games.update(gameId, { comparisonMode: mode })
    set((s) => ({
      games: s.games.map((g) =>
        g.id === gameId ? { ...g, comparisonMode: mode } : g
      ),
    }))
  },

  // ── Stats ─────────────────────────────────────────────────────────────────
  async recordAnswer(gameId, correlationId, correct, responseTimeMs) {
    const game = get().games.find((g) => g.id === gameId)
    if (!game) return

    const existing = game.stats.find((s) => s.correlationId === correlationId)
    let newStats: CorrelationStat[]

    if (existing) {
      newStats = game.stats.map((s): CorrelationStat =>
        s.correlationId === correlationId
          ? {
              ...s,
              hits: s.hits + (correct ? 1 : 0),
              misses: s.misses + (correct ? 0 : 1),
              responseTimes: [...s.responseTimes, responseTimeMs],
            }
          : s
      )
    } else {
      newStats = [
        ...game.stats,
        {
          correlationId,
          hits: correct ? 1 : 0,
          misses: correct ? 0 : 1,
          responseTimes: [responseTimeMs],
        },
      ]
    }

    const updates: Partial<Game> = {
      stats: newStats,
      totalHits: game.totalHits + (correct ? 1 : 0),
      totalMisses: game.totalMisses + (correct ? 0 : 1),
    }

    await db.games.update(gameId, updates)
    set((s) => ({
      games: s.games.map((g) =>
        g.id === gameId ? { ...g, ...updates } : g
      ),
    }))
  },

  async resetGameStats(gameId) {
    const updates: Partial<Game> = {
      stats: [],
      totalHits: 0,
      totalMisses: 0,
      totalTimeMs: 0,
    }
    await db.games.update(gameId, updates)
    set((s) => ({
      games: s.games.map((g) =>
        g.id === gameId ? { ...g, ...updates } : g
      ),
    }))
  },
}))
