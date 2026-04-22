import { v4 as uuidv4 } from 'uuid'
import type { Correlation } from '@/types'

// Matches: "word1" -> "word2"  OR  "word1" <-> "word2"
// Tolerant of extra spaces outside quotes.
const LINE_REGEX = /^\s*"(.+?)"\s*(<?->)\s*"(.+?)"\s*$/

/**
 * Parses a .txt file into an array of Correlation objects.
 * Bidirectional arrows (<->) generate two entries.
 * Invalid lines are silently skipped (console.warn).
 */
export function parseTxt(raw: string): Correlation[] {
  const correlations: Correlation[] = []

  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue // skip blank lines

    const match = trimmed.match(LINE_REGEX)
    if (!match) {
      console.warn(`[Parser] Skipping invalid line: "${line}"`)
      continue
    }

    const [, word1, arrow, word2] = match

    // Always add word1 → word2
    correlations.push({ id: uuidv4(), prompt: word1, answer: word2 })

    // Bidirectional: also add word2 → word1
    if (arrow === '<->') {
      correlations.push({ id: uuidv4(), prompt: word2, answer: word1 })
    }
  }

  return correlations
}
