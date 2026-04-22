import type { Correlation } from '@/types'

/**
 * Serializes correlations back to the .txt format.
 * Pairs A->B + B->A are collapsed back into A <-> B.
 */
export function serializeTxt(correlations: Correlation[]): string {
  const lines: string[] = []
  const used = new Set<string>()

  for (const corr of correlations) {
    if (used.has(corr.id)) continue

    const inverse = correlations.find(
      (c) => !used.has(c.id) && c.prompt === corr.answer && c.answer === corr.prompt
    )

    if (inverse) {
      lines.push(`"${corr.prompt}" <-> "${corr.answer}"`)
      used.add(corr.id)
      used.add(inverse.id)
    } else {
      lines.push(`"${corr.prompt}" -> "${corr.answer}"`)
      used.add(corr.id)
    }
  }

  return lines.join('\n')
}

export function downloadTxt(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
