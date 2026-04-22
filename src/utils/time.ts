/** Format milliseconds to HH:MM:SS */
export function formatHMS(ms: number): string {
  const totalSecs = Math.floor(ms / 1000)
  const h = Math.floor(totalSecs / 3600)
  const m = Math.floor((totalSecs % 3600) / 60)
  const s = totalSecs % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

/** Format milliseconds to M:SS */
export function formatMS(ms: number): string {
  const totalSecs = Math.floor(ms / 1000)
  const m = Math.floor(totalSecs / 60)
  const s = totalSecs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Format milliseconds to seconds with one decimal */
export function formatSecs(ms: number): string {
  return (ms / 1000).toFixed(1) + 's'
}

/** Average of an array of numbers */
export function avg(nums: number[]): number {
  if (nums.length === 0) return 0
  return nums.reduce((a, b) => a + b, 0) / nums.length
}
