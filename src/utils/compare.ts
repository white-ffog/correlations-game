import type { CompareMode } from '@/types'

/** Levenshtein distance — no external dependencies */
function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  // Build (m+1) × (n+1) DP table
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

/**
 * Returns true if userInput matches correctAnswer under the given mode.
 *
 * - strict: exact equality
 * - trim:   case-insensitive + trim whitespace from both ends
 * - fuzzy:  trim + case-insensitive + Levenshtein ≤ 20% of correct answer length
 */
export function checkAnswer(
  userInput: string,
  correctAnswer: string,
  mode: CompareMode
): boolean {
  switch (mode) {
    case 'strict':
      return userInput === correctAnswer

    case 'trim':
      return (
        userInput.trim().toLowerCase() === correctAnswer.trim().toLowerCase()
      )

    case 'fuzzy': {
      const a = userInput.trim().toLowerCase()
      const b = correctAnswer.trim().toLowerCase()
      if (a === b) return true
      // Tolerance: at most 20% of the correct answer's length (minimum 1)
      const maxDist = Math.max(1, Math.floor(b.length * 0.2))
      return levenshtein(a, b) <= maxDist
    }
  }
}
