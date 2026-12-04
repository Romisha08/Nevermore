import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import { useDragPiece } from '@ui/PlacementBoard'

import { DemoBadge } from '../../components/BoardBits'
import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { WORD_LINES } from '../../content/lines'
import { pictureName } from '../../content/pictures/library'
import { GlassCase } from './GlassCase'
import { AliveRow, WordRibbon } from './Ribbon'
import { WORD_ROUNDS } from './content'

const DEMO_MS = 2400

/**
 * Words Come Alive (design §6.5): a sleepy word floats on a ribbon above the
 * reading desk. The child moves it to the picture it names (drag it, or tap
 * the ribbon then a picture, or tap a picture). The picture wakes, its letters
 * swirl round it, and it joins the glowing creatures above the desk.
 */
export default function WordsComeAlive({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const round = useMemo(() => pickContent(WORD_ROUNDS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [held, setHeld] = useState(false)
  const [awake, setAwake] = useState<string | null>(null)
  const [sleepy, setSleepy] = useState<{ id: string; n: number } | null>(null)
  const [demo, setDemo] = useState(false)
  const woken = useRef<string[]>([])
  const done = useRef(false)

  useEffect(() => {
    seen.current.add(round.id)
    done.current = false
    setAwake(null)
    setSleepy(null)
    setHeld(false)
    announce(`The word is ${round.word}. Which picture is it?`)
  }, [round, announce])

  useEffect(() => {
    if (demoRequest === 0) return
    setDemo(true)
    const timer = setTimeout(() => {
      setDemo(false)
    }, DEMO_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [demoRequest])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  const offer = (picture: string) => {
    if (done.current) return
    setHeld(false)
    if (picture === round.picture) {
      done.current = true
      play('realm.athenaeum.page')
      setAwake(picture)
      woken.current = [...woken.current, picture].slice(-5)
      announce(round.line)
      run.fit()
      return
    }
    setSleepy((s) => ({ id: picture, n: (s?.n ?? 0) + 1 }))
    announce(WORD_LINES.notYet)
    run.notYet()
  }

  const drag = useDragPiece({
    still,
    onStart: () => {
      setHeld(true)
    },
    onDrop: (slot) => {
      if (slot) offer(slot.replace('case-', ''))
      else {
        setHeld(false)
        announce(`${WORD_LINES.ribbon} went back.`)
      }
    },
  })

  const hidden = run.hintStep >= 3 ? round.options.filter((p) => p !== round.picture).slice(0, 2) : []
  const shown = round.options.filter((p) => !hidden.includes(p))

  return (
    <div data-activity-view="words-come-alive" data-round-id={round.id} data-ath-board="gallery" data-still={String(still)} style={boardStyle('gallery')} className={`${BOARD_PANEL} max-w-4xl`}>
      <AliveRow pictures={woken.current} still={still} />
      <WordRibbon
        word={round.word}
        held={held}
        firstLetterGlow={run.hintStep >= 2}
        still={still}
        handlers={drag.handlers}
        demo={demo}
        onClick={() => {
          if (drag.consumeClick()) return
          setHeld((h) => !h)
          announce(held ? `${WORD_LINES.ribbon} put down.` : `Holding ${round.word}. Choose a picture.`)
        }}
      />
      <ul aria-label={WORD_LINES.cases} data-desk="" className="flex flex-wrap items-end justify-center gap-space-4">
        {shown.map((p) => (
          <li key={p} className="relative">
            <GlassCase
              picture={p}
              label={`Picture of a ${pictureName(p)}`}
              awake={awake === p ? round.alive : null}
              letters={awake === p ? round.word : null}
              sleepy={sleepy?.id === p ? sleepy.n : 0}
              hint={run.hintStep >= 2 && p === round.picture}
              still={still}
              onOffer={() => {
                offer(p)
              }}
            />
            {demo && p === round.picture ? <DemoBadge step={2} /> : null}
          </li>
        ))}
      </ul>
      {awake ? (
        <p data-alive-caption="" className="font-body text-body text-parchment-light">
          {round.line}
        </p>
      ) : null}
    </div>
  )
}
