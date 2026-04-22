export interface Correlation {
  id: string
  prompt: string
  answer: string
}

export interface CorrelationStat {
  correlationId: string
  hits: number
  misses: number
  responseTimes: number[] // milliseconds
}

export type CompareMode = 'strict' | 'trim' | 'fuzzy'

export interface Game {
  id: string
  name: string
  rawTxt: string
  correlations: Correlation[]
  comparisonMode: CompareMode
  totalTimeMs: number
  totalHits: number
  totalMisses: number
  stats: CorrelationStat[]
}

export interface UserProfile {
  id: 1
  name: string
  bio: string
  avatarBlob?: Blob
  totalAppTimeMs: number
}

export type GameMode = 'insertion' | 'selection'

export type FeedbackState = 'idle' | 'correct' | 'wrong'
