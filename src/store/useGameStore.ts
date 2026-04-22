import { create } from 'zustand'
import type { Correlation, GameMode } from '@/types'

// ── Helpers ──────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Picks 5 distinct answer strings for selection mode:
 * 1 correct + up to 4 wrong pulled from the game's pool.
 * If the pool has fewer than 5 unique answers, we use what's available.
 */
function buildChoices(correct: Correlation, all: Correlation[]): string[] {
  const pool = [...new Set(all.filter((c) => c.id !== correct.id).map((c) => c.answer))]
  const wrong = shuffle(pool).slice(0, 4)
  return shuffle([correct.answer, ...wrong])
}

// ── State shape ───────────────────────────────────────────────────────────────

interface GameStoreState {
  // Session identity
  gameId: string | null
  mode: GameMode | null

  // Round state
  allCorrelations: Correlation[]   // full list — never mutated during session
  deck: Correlation[]              // remaining cards in this cycle
  current: Correlation | null
  choices: string[]                // only used in selection mode

  // Timing
  sessionHits: number
  sessionMisses: number
  sessionStartMs: number
  questionStartMs: number

  // Actions
  startSession: (gameId: string, correlations: Correlation[], mode: GameMode) => void
  nextQuestion: () => void
  endSession: () => void
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameStoreState>((set, get) => ({
  gameId: null,
  mode: null,
  allCorrelations: [],
  deck: [],
  current: null,
  choices: [],
  sessionHits: 0,
  sessionMisses: 0,
  sessionStartMs: 0,
  questionStartMs: 0,

  startSession(gameId, correlations, mode) {
    if (correlations.length === 0) return

    const shuffled = shuffle(correlations)
    const [current, ...rest] = shuffled

    set({
      gameId,
      mode,
      allCorrelations: correlations,
      deck: rest,
      current,
      choices: mode === 'selection' ? buildChoices(current, correlations) : [],
      sessionHits: 0,
      sessionMisses: 0,
      sessionStartMs: Date.now(),
      questionStartMs: Date.now(),
    })
  },

  nextQuestion() {
    const { deck, allCorrelations, mode } = get()
    if (allCorrelations.length === 0) return

    // If the deck is empty, start a new cycle (reshuffle everything)
    const source = deck.length > 0 ? deck : shuffle(allCorrelations)
    const [current, ...rest] = source

    set({
      deck: rest,
      current,
      choices: mode === 'selection' ? buildChoices(current, allCorrelations) : [],
      questionStartMs: Date.now(),
    })
  },

  endSession() {
    set({
      gameId: null,
      mode: null,
      allCorrelations: [],
      deck: [],
      current: null,
      choices: [],
      sessionHits: 0,
      sessionMisses: 0,
      sessionStartMs: 0,
      questionStartMs: 0,
    })
  },
}))
