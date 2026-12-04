import { useCallback, useRef, useState } from 'react'

export interface SpokenLine {
  text: string
  /** Changes on every line, even a repeated one. */
  n: number
}

/**
 * The character's current line (REQ-R03-13). It stays until replaced or
 * dismissed, with no timer. Every line also goes to the realm's single live
 * region, prefixed with the speaker's name.
 */
export function useSpeech(speaker: string, announce: (text: string) => void) {
  const [line, setLine] = useState<SpokenLine | null>(null)
  const last = useRef('')
  const say = useCallback(
    (text: string) => {
      last.current = text
      setLine((l) => ({ text, n: (l?.n ?? 0) + 1 }))
      announce(`${speaker}: ${text}`)
    },
    [speaker, announce],
  )
  const repeat = useCallback(() => {
    if (last.current) say(last.current)
  }, [say])
  const dismiss = useCallback(() => {
    setLine(null)
  }, [])
  return { line, say, repeat, dismiss }
}
