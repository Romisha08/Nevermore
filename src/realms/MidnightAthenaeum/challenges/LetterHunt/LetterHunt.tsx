import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import { PlacementBoard } from '@ui/PlacementBoard'
import type { BoardPiece, BoardSlot } from '@ui/PlacementBoard'

import { DemoBadge, ShelfProgress } from '../../components/BoardBits'
import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { useDetail } from '../../components/useDetail'
import { LETTER_LINES } from '../../content/lines'
import { ATH_INK as I } from '../../content/palette'
import { lettersOf } from '../../content/pictures/library'
import { Picture } from '../../content/pictures/Picture'
import { LETTER_WORDS } from './content'
import { LetterBlock, PrintedLetter } from './LetterBlock'
import { blockIds, fitsGap, letterOfBlock, spareBlocks, spokenPattern } from './rules'

const DEMO_MS = 2400

/**
 * The Letter Hunt (design §6.4): an enchanted book shows a picture and its
 * word with a gap. The child puts a floating alphabet block in the gap. A
 * fitting block clicks in, the letters light, and the book releases a small
 * golden picture. Pick by drag, tap or Enter; nothing is ever lost.
 */
export default function LetterHunt({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const detail = useDetail()
  const seen = useRef(new Set<string>())
  const item = useMemo(() => pickContent(LETTER_WORDS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const filled = useRef(new Set<number>())
  const [lit, setLit] = useState(false)
  const [demo, setDemo] = useState<{ block: string; slot: string } | null>(null)

  useEffect(() => {
    seen.current.add(item.id)
    filled.current = new Set()
    setLit(false)
    announce(`A picture of a ${item.picture}. The word: ${spokenPattern(item, new Set())}.`)
  }, [item, announce])

  // "Show me how": a 1 on the right block, a 2 on the first open gap.
  useEffect(() => {
    if (demoRequest === 0) return
    const open = item.gaps.find((g) => !filled.current.has(g))
    if (open === undefined) return
    const block = blockIds(item).find((id) => letterOfBlock(item, id) === item.word[open])
    if (!block) return
    setDemo({ block, slot: `letter-${String(open)}` })
    const timer = setTimeout(() => {
      setDemo(null)
    }, DEMO_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [demoRequest, item])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  const fixed = useMemo(
    () => lettersOf(item.word).flatMap((letter, i) => (item.gaps.includes(i) ? [] : [{ id: `${item.id}-fixed-${String(i)}`, letter, slot: `letter-${String(i)}` }])),
    [item],
  )
  const prefilled = useMemo(() => Object.fromEntries(fixed.map((f) => [f.slot, f.id])), [fixed])
  const letterOf = (pieceId: string) => letterOfBlock(item, pieceId) ?? fixed.find((f) => f.id === pieceId)?.letter

  const pieces: BoardPiece[] = [
    ...blockIds(item).map((id, i) => ({
      id,
      label: `Letter ${item.options[i]}`,
      render: () => (
        <span className="relative">
          <LetterBlock letter={item.options[i]} detail={detail} still={still} bobDelay={i * 0.7} />
          {demo?.block === id ? <DemoBadge step={1} /> : null}
        </span>
      ),
    })),
    ...fixed.map((f) => ({ id: f.id, label: `Letter ${f.letter}`, render: () => <PrintedLetter letter={f.letter} lit={lit} /> })),
  ]

  const slots: BoardSlot[] = lettersOf(item.word).map((letter, i) => ({
    id: `letter-${String(i)}`,
    label: item.gaps.includes(i) ? `Gap ${String(item.gaps.indexOf(i) + 1)} in the word` : `Letter ${letter}`,
    render: (occupant) => {
      const shown = occupant ? letterOf(occupant) : undefined
      return (
        <span className="relative">
          {shown ? <PrintedLetter letter={shown} lit={lit || item.gaps.includes(i)} /> : <GapMark />}
          {demo?.slot === `letter-${String(i)}` ? <DemoBadge step={2} /> : null}
        </span>
      )
    },
  }))

  const onPlace = (pieceId: string, slotId: string) => {
    const index = Number(slotId.slice('letter-'.length))
    const letter = letterOf(pieceId)
    const ok = letter !== undefined && fitsGap(item, index, letter)
    if (!ok) {
      announce(LETTER_LINES.notYet)
      run.notYet()
      return false
    }
    play('realm.place')
    filled.current.add(index)
    if (item.gaps.every((g) => filled.current.has(g))) {
      setLit(true)
      announce(`${item.word}! ${lettersOf(item.word).join(', ')}.`)
      run.fit()
    }
    return true
  }

  const open = item.gaps.find((g) => !filled.current.has(g))
  const highlight = run.hintStep >= 2 && open !== undefined ? [`letter-${String(open)}`] : []
  const hidden = run.hintStep >= 3 ? spareBlocks(item).slice(0, 2) : []
  const releasing = run.phase === 'roundComplete'

  return (
    <div data-activity-view="letter-hunt" data-word={item.id} data-ath-board="alcove" data-still={String(still)} style={boardStyle('alcove')} className={`${BOARD_PANEL} max-w-4xl`}>
      <ShelfProgress filled={run.round} total={run.totalRounds} colour={I.ember} />
      <div data-open-book="" className="flex w-full flex-wrap items-center justify-center gap-space-5 rounded-2xl border-2 p-space-4" style={{ borderColor: I.gold, background: `linear-gradient(90deg, ${I.woodDark}, ${I.wood} 49%, ${I.woodDark} 50%, ${I.wood})` }}>
        <div data-book-picture="" data-hint={String(run.hintStep >= 2)} className="relative flex h-40 w-40 items-center justify-center rounded-xl border-2" style={{ background: I.paperMid, borderColor: I.gold }}>
          <Picture name={item.picture} size={132} label={`Picture of a ${item.picture}`} />
          {releasing ? (
            <motion.span
              aria-hidden="true"
              data-release=""
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0.9, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: still ? 0 : -90, scale: 0.5 }}
              transition={{ duration: still ? 0.3 : 0.9, ease: 'easeOut' }}
            >
              <span className="rounded-full p-space-2" style={{ background: I.glow, opacity: 0.85 }}>
                <Picture name={item.picture} size={56} />
              </span>
            </motion.span>
          ) : null}
        </div>
        <PlacementBoard
          pieces={pieces}
          slots={slots}
          prefilled={prefilled}
          onPlace={onPlace}
          announce={announce}
          still={still}
          trayLabel={LETTER_LINES.blocks}
          hidden={hidden}
          highlight={highlight}
          roundKey={`${item.id}-${String(run.round)}`}
        />
      </div>
    </div>
  )
}

/** An empty gap: a dashed gold outline with a small question quill. */
function GapMark() {
  return (
    <svg aria-hidden="true" data-gap="" viewBox="0 0 48 48" width={44} height={44}>
      <rect x="4" y="4" width="40" height="40" rx="8" fill={I.woodDark} stroke={I.amberLight} strokeWidth="2" strokeDasharray="5 4" />
      <path d="M24 34 v-2 c0 -4 6 -5 6 -10 a6 6 0 0 0 -12 0" fill="none" stroke={I.amberLight} strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="39" r="1.8" fill={I.amberLight} />
    </svg>
  )
}
