import { useState, useEffect, useRef } from 'react'

/**
 * Returns elapsed milliseconds since mount (or since `startMs` if provided).
 * Updates every second.
 */
export function useElapsedMs(startMs?: number): number {
  const origin = useRef(startMs ?? Date.now())
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    origin.current = startMs ?? Date.now()
    const id = setInterval(() => {
      setElapsed(Date.now() - origin.current)
    }, 1000)
    return () => clearInterval(id)
  }, [startMs])

  return elapsed
}
