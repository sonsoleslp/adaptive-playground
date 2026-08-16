import { useEffect, useRef, useState } from 'react'

/**
 * Live time-on-task timer. Restarts whenever `resetKey` changes (i.e. a new
 * question is presented) and freezes while `paused` is true (after submission).
 * Returns elapsed seconds as a float.
 */
export function useTimer(resetKey: unknown, paused: boolean): number {
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef<number>(Date.now())
  const accumRef = useRef<number>(0)

  // New question -> reset the clock.
  useEffect(() => {
    startRef.current = Date.now()
    accumRef.current = 0
    setElapsed(0)
  }, [resetKey])

  useEffect(() => {
    if (paused) {
      // Freeze: bank the elapsed time so a later resume continues from here.
      accumRef.current += (Date.now() - startRef.current) / 1000
      setElapsed(accumRef.current)
      return
    }
    startRef.current = Date.now()
    const id = setInterval(() => {
      setElapsed(accumRef.current + (Date.now() - startRef.current) / 1000)
    }, 250)
    return () => clearInterval(id)
  }, [paused, resetKey])

  return elapsed
}
