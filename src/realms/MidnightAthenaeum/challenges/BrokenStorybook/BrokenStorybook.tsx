import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { STORY_LINES } from '../../content/lines'
import { STORIES } from './content'
import { PageCard, PageSlot, ReadLantern } from './PageParts'
import { firstMisfit, nextCorrectPage, shuffledPages } from './rules'
import { StoryPanel } from './StoryPanel'

/** Each page plays for about 1.5 s while the book reads (design §6.6). */
export const READ_MS = 1500
export const READ_STILL_MS = 400
const DEMO_MS = 2400

/**
 * The Broken Storybook (design §6.6): loose pages lie by the giant book. The
 * child looks at a page, then puts it in a numbered place. When every place
 * is full the book reads the story aloud in captions, page by page. If a page
 * does not fit yet, the book stops there with a sparkle, and the pages from
 * that spot go back to the pile; the pages before it stay.
 */
export default function BrokenStorybook({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const story = useMemo(() => pickContent(STORIES, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const order = useMemo(() => shuffledPages(story, run.seed), [story, run.seed])
  const pageOf = (id: string) => story.pages.find((p) => p.id === id)
  const [slots, setSlots] = useState<(string | null)[]>(() => story.pages.map(() => null))
  const [held, setHeld] = useState<string | null>(null)
  const [kept, setKept] = useState(0)
  const [reading, setReading] = useState<number | null>(null)
  const [misfit, setMisfit] = useState<number | null>(null)
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    seen.current.add(story.id)
    setSlots(story.pages.map(() => null))
    setHeld(null)
    setKept(0)
    setReading(null)
    setMisfit(null)
    announce(`${story.title}. ${String(story.pages.length)} pages to put in order.`)
  }, [story, announce])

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

  // The read-through: one page at a time, stopping at the first that does not fit.
  useEffect(() => {
    if (reading === null) return
    const page = story.pages.find((p) => p.id === slots[reading])
    const stop = firstMisfit(story, slots)
    if (reading === stop) {
      setReading(null)
      setMisfit(stop)
      setKept(stop)
      setSlots((s) => s.map((id, i) => (i < stop ? id : null)))
      announce(`${STORY_LINES.notYet} Page ${String(stop + 1)}.`)
      run.notYet()
      return
    }
    play('realm.athenaeum.page')
    if (page) announce(`Page ${String(reading + 1)}: ${page.caption}`)
    const timer = setTimeout(
      () => {
        if (reading + 1 < story.pages.length) setReading(reading + 1)
        else {
          setReading(null)
          announce(STORY_LINES.flows)
          run.fit()
        }
      },
      still ? READ_STILL_MS : READ_MS,
    )
    return () => {
      clearTimeout(timer)
    }
    // Slots cannot change while the book reads, so this steps once per page.
  }, [reading, slots, story, still, announce, play, run])

  const full = slots.every((s) => s !== null)
  const startReading = () => {
    if (!full || reading !== null) return
    setMisfit(null)
    announce(STORY_LINES.reading)
    setReading(0)
  }

  const put = (slotIndex: number, pageId: string | null = held) => {
    if (reading !== null || slotIndex < kept || pageId === null) return
    const next = slots.map((id) => (id === pageId ? null : id))
    next[slotIndex] = pageId
    setSlots(next)
    setHeld(null)
    setMisfit(null)
    const page = pageOf(pageId)
    announce(`Page ${String(slotIndex + 1)}: ${page?.caption ?? ''}.`)
    if (next.every((s) => s !== null)) {
      announce(STORY_LINES.reading)
      setReading(0)
    }
  }

  const unplace = (slotIndex: number) => {
    if (reading !== null || slotIndex < kept) return
    setSlots((s) => s.map((id, i) => (i === slotIndex ? null : id)))
  }

  const pile = order.filter((id) => !slots.includes(id))
  const firstOpen = slots.findIndex((s) => s === null)
  const nextPage = nextCorrectPage(story, slots, kept)
  const hintSlot = run.hintStep >= 2 ? (misfit ?? firstOpen) : -1
  const heldPage = held ? pageOf(held) : undefined

  return (
    <div data-activity-view="broken-storybook" data-story={story.id} data-reading={reading ?? ''} data-ath-board="dais" data-still={String(still)} style={boardStyle('dais')} className={`${BOARD_PANEL} max-w-5xl`}>
      <p className="font-display text-heading text-parchment-light">{story.title}</p>
      <ol aria-label={STORY_LINES.slots} data-storybook="" className="flex flex-wrap justify-center gap-space-3">
        {slots.map((id, i) => {
          const page = id ? pageOf(id) : undefined
          return (
            <li key={`slot-${String(i)}`}>
              <PageSlot
                index={i}
                page={page}
                kept={i < kept}
                reading={reading === i}
                misfit={misfit === i}
                highlight={hintSlot === i}
                demo={demo && i === firstOpen}
                still={still}
                onActivate={() => {
                  if (held) put(i)
                  else if (id) unplace(i)
                }}
              />
            </li>
          )
        })}
      </ol>
      {heldPage ? (
        <div data-page-closer="" className="flex items-center gap-space-3">
          <StoryPanel page={heldPage} still={still} width={176} />
          <p className="max-w-[14rem] font-body text-body text-parchment-light">{heldPage.caption}</p>
        </div>
      ) : null}
      <ul aria-label={STORY_LINES.pile} data-page-pile="" className="flex flex-wrap justify-center gap-space-3">
        {pile.map((id) => {
          const page = pageOf(id)
          return page ? (
            <li key={id}>
              <PageCard
                page={page}
                held={held === id}
                hint={run.hintStep >= 3 && id === nextPage}
                demo={demo && id === nextPage}
                still={still}
                disabled={reading !== null}
                onSelect={() => {
                  setHeld((h) => (h === id ? null : id))
                  announce(held === id ? 'Page put down.' : `${page.caption}. Choose a place in the book.`)
                }}
                onDrop={(slotIndex) => {
                  put(slotIndex, id)
                }}
              />
            </li>
          ) : null
        })}
      </ul>
      <ReadLantern ready={full && reading === null} onRead={startReading} />
    </div>
  )
}
