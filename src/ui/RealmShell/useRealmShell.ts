import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useProgressStore } from '@core/progress/progressStore'
import { useRealmProgress } from '@core/realm/hooks/useRealmProgress'
import { realmCompleted, shouldPlayFinale } from '@core/realm/restoration'
import type { CharacterApi, CharacterPose, RealmSceneSpec, StagePoint } from '@core/realm/types'

import { useSpeech } from './useSpeech'
import { useTimers } from './useTimers'

export const REVEAL_MS = 1400
export const REVEAL_STILL_MS = 400
export const LEAVE_MS = 400
export const POSE_MS = 1500

/**
 * Everything a realm visit does over time (design §3.6), kept out of the
 * component so RealmShell stays a plain composition: entry, greeting, opening
 * and closing activities, completion, reveal and finale, curiosities, leave.
 */
export function useRealmShell(spec: RealmSceneSpec, still: boolean, announce: (text: string) => void) {
  const realmId = spec.config.id
  const navigate = useNavigate()
  const after = useTimers()
  const progress = useRealmProgress(realmId)
  const speech = useSpeech(spec.characterName, announce)
  const [firstVisit] = useState(() => progress.discovered.length === 0 && progress.completed.size === 0)
  const [entering, setEntering] = useState(true)
  const [openId, setOpenId] = useState<string | null>(null)
  const [revealing, setRevealing] = useState<string | null>(null)
  const [finale, setFinale] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [pose, setPose] = useState<CharacterPose>('idle')
  const [look, setLook] = useState<StagePoint | null>(null)
  const [poke, setPoke] = useState<{ id: string; n: number } | null>(null)
  const [curiosity, setCuriosity] = useState<string | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const returnFocus = useRef(false)

  const character = useMemo<CharacterApi>(
    () => ({
      say: speech.say,
      react: (p, target) => {
        setPose(p)
        if (target) setLook(target)
        after(POSE_MS, () => {
          setPose('idle')
        })
      },
      look: setLook,
    }),
    [speech.say, after],
  )

  const finishEntry = useCallback(() => {
    setEntering(false)
    // First visit: one short line. Later visits: a silent, friendly gesture (REQ-R01-08).
    if (firstVisit) speech.say(spec.greeting)
    else character.react('happy')
  }, [firstVisit, speech, spec.greeting, character])

  const open = useCallback(
    (id: string, from: HTMLElement | null) => {
      if (entering || finale || leaving) return
      opener.current = from
      setCuriosity(null)
      speech.dismiss()
      useProgressStore.getState().markActivityDiscovered(realmId, id)
      setOpenId(id)
    },
    [entering, finale, leaving, realmId, speech],
  )

  const close = useCallback(() => {
    returnFocus.current = true
    speech.dismiss()
    setOpenId(null)
  }, [speech])

  // Focus goes back to whatever opened the activity (REQ-R08-04).
  useEffect(() => {
    if (openId !== null || !returnFocus.current) return
    returnFocus.current = false
    opener.current?.focus()
  }, [openId])

  const complete = useCallback(
    (id: string) => {
      const store = useProgressStore.getState()
      const before = realmCompleted(realmId, store.realms[realmId].challengesCompleted)
      store.completeChallenge(realmId, id)
      const now = realmCompleted(realmId, useProgressStore.getState().realms[realmId].challengesCompleted)
      const wake = shouldPlayFinale(before, now, store.activity[realmId].finaleSeen)
      const definition = spec.activities.find((a) => a.id === id)
      close()
      setRevealing(definition?.revealId ?? null)
      if (definition) announce(definition.revealCaption)
      after(still ? REVEAL_STILL_MS : REVEAL_MS, () => {
        setRevealing(null)
        if (wake) {
          useProgressStore.getState().markFinaleSeen(realmId)
          setFinale(true)
        }
      })
    },
    [realmId, spec.activities, close, announce, after, still],
  )

  const touchCuriosity = useCallback(
    (id: string) => {
      const d = spec.discoverables.find((x) => x.id === id)
      if (!d) return
      setPoke((p) => ({ id, n: (p?.n ?? 0) + 1 }))
      setCuriosity(d.reaction)
      announce(d.reaction)
    },
    [spec.discoverables, announce],
  )

  const leave = useCallback(() => {
    if (leaving) return
    setLeaving(true)
    after(still ? 0 : LEAVE_MS, () => {
      void navigate('/atlas')
    })
  }, [leaving, after, still, navigate])

  // Escape closes the open activity. The bubble and a held piece catch Escape first.
  useEffect(() => {
    if (openId === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [openId, close])

  return {
    progress,
    speech,
    character,
    pose,
    look,
    poke,
    curiosity,
    entering,
    finishEntry,
    openId,
    open,
    close,
    complete,
    revealing,
    finale,
    replayFinale: () => {
      if (!openId && !entering) setFinale(true)
    },
    endFinale: () => {
      setFinale(false)
    },
    leaving,
    leave,
    touchCuriosity,
  }
}
