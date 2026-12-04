import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import { PlacementBoard } from '@ui/PlacementBoard'
import type { BoardPiece, BoardSlot } from '@ui/PlacementBoard'

import { DemoBadge, PathProgress, TrailDirection } from '../../components/BoardBits'
import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { PATH_LINES } from '../../content/lines'
import { PATH_PUZZLES } from './content'
import { cellLabel, distractors, fits, gapIndexes, patternText, tokenName } from './rules'
import { GapFace, StoneFace } from './StoneFace'

const DEMO_MS = 2400

/**
 * Lost Forest Paths (design §6.1): put loose stones into the gaps of a broken
 * path so its pattern continues. Pick by drag, tap or Enter; place in a gap.
 * A stone that does not fit glides back; nothing is ever lost.
 */
export default function LostForestPaths({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  // A new puzzle only when the round's seed or tier changes.
  const puzzle = useMemo(() => pickContent(PATH_PUZZLES, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const gaps = useMemo(() => gapIndexes(puzzle), [puzzle])
  const filled = useRef(new Set<number>())
  const [demo, setDemo] = useState<{ stone: string; slot: string } | null>(null)

  useEffect(() => {
    seen.current.add(puzzle.id)
    filled.current = new Set()
    announce(patternText(puzzle))
  }, [puzzle, announce])

  // "Show me how": point at the right stone, then at the first open gap.
  useEffect(() => {
    if (demoRequest === 0) return
    const open = gaps.find((g) => !filled.current.has(g))
    if (open === undefined) return
    const stone = puzzle.stones.find((s) => fits(puzzle, open, s.token))
    if (!stone) return
    setDemo({ stone: stone.id, slot: `cell-${String(open)}` })
    const timer = setTimeout(() => {
      setDemo(null)
    }, DEMO_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [demoRequest, gaps, puzzle])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  const fixed = useMemo(
    () => puzzle.cells.flatMap((c, i) => (c.kind === 'stone' ? [{ id: `fixed-${String(i)}`, token: c.token, slot: `cell-${String(i)}` }] : [])),
    [puzzle],
  )
  const prefilled = useMemo(() => Object.fromEntries(fixed.map((f) => [f.slot, f.id])), [fixed])
  const tokenOf = (pieceId: string) => [...puzzle.stones, ...fixed].find((s) => s.id === pieceId)?.token

  const pieces: BoardPiece[] = [
    ...puzzle.stones.map((s) => ({
      id: s.id,
      label: `${tokenName(s.token)} stone`,
      render: () => (
        <span className="relative">
          <StoneFace token={s.token} />
          {demo?.stone === s.id ? <DemoBadge step={1} /> : null}
        </span>
      ),
    })),
    ...fixed.map((f) => ({ id: f.id, label: `${tokenName(f.token)} stone`, render: () => <StoneFace token={f.token} /> })),
  ]

  const slots: BoardSlot[] = puzzle.cells.map((cell, i) => ({
    id: `cell-${String(i)}`,
    label: cellLabel(puzzle, i),
    render: (occupant) => {
      const token = occupant ? tokenOf(occupant) : undefined
      return (
        <span className="relative">
          {token ? <StoneFace token={token} settled={cell.kind === 'gap'} /> : <GapFace clue={cell.kind === 'gap' ? cell.clue : undefined} />}
          {demo?.slot === `cell-${String(i)}` ? <DemoBadge step={2} /> : null}
        </span>
      )
    },
  }))

  const onPlace = (pieceId: string, slotId: string) => {
    const index = Number(slotId.slice('cell-'.length))
    const token = tokenOf(pieceId)
    const ok = token !== undefined && fits(puzzle, index, token)
    if (ok) {
      play('realm.place')
      filled.current.add(index)
      if (gaps.every((g) => filled.current.has(g))) run.fit()
    } else {
      run.notYet()
    }
    return ok
  }

  const open = gaps.find((g) => !filled.current.has(g))
  const highlight = run.hintStep >= 2 && open !== undefined ? [`cell-${String(open)}`] : []
  const hidden = run.hintStep >= 3 ? distractors(puzzle).slice(0, 2).map((s) => s.id) : []
  const isOdd = puzzle.kind === 'oddOneOut'

  return (
    <div
      data-activity-view="lost-forest-paths"
      data-puzzle={puzzle.id}
      data-wilds-board="paths"
      data-still={String(still)}
      style={boardStyle('paths')}
      className={`${BOARD_PANEL} max-w-3xl`}
    >
      <PathProgress lit={run.round} total={run.totalRounds} />
      <TrailDirection />
      {isOdd ? <p className="font-body text-body text-parchment-light">{PATH_LINES.hollow}</p> : null}
      <PlacementBoard
        pieces={pieces}
        slots={slots}
        prefilled={prefilled}
        onPlace={onPlace}
        announce={announce}
        still={still}
        trayLabel="Stones on the moss"
        hidden={hidden}
        highlight={highlight}
        roundKey={`${puzzle.id}-${String(run.round)}`}
      />
    </div>
  )
}
