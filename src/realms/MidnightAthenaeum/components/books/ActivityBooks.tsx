import type { CSSProperties } from 'react'

import type { DetailLevel } from '@core/realm/types'
import { artPosition } from '@ui/ParallaxStage'

import { HOTSPOTS, PLAQUES } from '../../content/layout'
import { ACTIVITY_TEXT } from '../../content/lines'
import { ATH_INK as I } from '../../content/palette'
import { BookBody } from './BookBody'
import { BOOK_FACES } from './bookFaces'
import type { BookId } from './bookFaces'

const ORDER: readonly BookId[] = ['letter-hunt', 'words-come-alive', 'broken-storybook']
/** Each side book turns a little toward the centre, in real CSS 3D. */
const TILT: Record<BookId, string> = {
  'letter-hunt': 'rotateX(16deg) rotateY(14deg)',
  'words-come-alive': 'rotateX(18deg)',
  'broken-storybook': 'rotateX(16deg) rotateY(-14deg)',
}
/** Book width in world units, as a share of the artboard (the hit circle is 140; the side books sit 270 apart). */
const BOOK_W = 230 / 1600

export interface ActivityBooksProps {
  completed: ReadonlySet<string>
  /** Broken Storybook done: its pages lift. */
  pagesLifted: boolean
  /** The finale has played: the storybook stands wide open, light rising. */
  awake: boolean
  detail: DetailLevel
  still: boolean
}

/**
 * The three magical activity books, each floating over its own pedestal in
 * its own coloured light, with its name always shown on a plaque beneath.
 * Pictures and names here are decorative copies: the shell's book buttons
 * carry the same names for assistive technology (hotspot labels).
 */
export function ActivityBooks({ completed, pagesLifted, awake, detail, still }: ActivityBooksProps) {
  const moving = !still && detail === 'full'
  return (
    <div aria-hidden="true" data-activity-books="" className="pointer-events-none absolute inset-0">
      {ORDER.map((id, i) => {
        const face = BOOK_FACES[id]
        const at = HOTSPOTS[id]
        const story = id === 'broken-storybook'
        return (
          <div
            key={id}
            data-ath-book={id}
            data-done={String(completed.has(id))}
            data-story-pages={story ? (pagesLifted ? 'lifted' : 'flat') : undefined}
            data-storybook-open={story ? String(awake) : undefined}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ ...artPosition(at.x, at.y), width: `${String(BOOK_W * 100)}%`, aspectRatio: '240 / 190' }}
          >
            {/* The book's own coloured light */}
            <div className="ath-book-halo absolute -inset-[30%] rounded-full" style={{ background: `radial-gradient(closest-side, ${face.light}, transparent)`, opacity: 0.45 }} />
            <div className="ath-book-lift relative h-full w-full">
              <div className={moving ? 'animate-realm-bob-slow h-full w-full' : 'h-full w-full'} style={{ '--bob': '-10px', animationDelay: `${String(-i * 2.4)}s` } as CSSProperties}>
                <div className={moving ? 'animate-realm-sway h-full w-full' : 'h-full w-full'} style={{ '--sway': '1.5deg', animationDelay: `${String(-i * 1.7)}s` } as CSSProperties}>
                  <div className="h-full w-full" style={{ transform: `perspective(700px) ${TILT[id]}`, transformStyle: 'flat' }}>
                    <BookBody theme={face.theme} pages={face.pages} emblem={face.emblem} lifted={story && pagesLifted} />
                    <svg aria-hidden="true" viewBox="0 0 240 190" className="absolute inset-0 h-full w-full overflow-visible">
                      {face.rising(moving)}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}
      {ORDER.map((id) => (
        <BookPlaque key={`plaque-${id}`} id={id} title={ACTIVITY_TEXT[id].title} done={completed.has(id)} />
      ))}
    </div>
  )
}

/**
 * The book's name, always visible on a stone-and-gold plaque. Parchment-light
 * on the darkest stone keeps far above 4.5:1. The tick is a shape, not colour.
 */
function BookPlaque({ id, title, done }: { id: BookId; title: string; done: boolean }) {
  const at = PLAQUES[id]
  return (
    <div
      data-book-plaque={id}
      className="absolute flex max-w-[9.5em] -translate-x-1/2 -translate-y-1/2 items-center gap-space-1 rounded-lg border-2 px-space-2 py-space-1 text-center font-ui font-bold leading-tight text-parchment-light"
      style={{ ...artPosition(at.x, at.y), fontSize: 'clamp(14px, 1.15vw, 19px)', background: I.stoneShadow, borderColor: I.gold, boxShadow: `0 0 12px ${I.night}` }}
    >
      {done ? (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0">
          <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke={I.amberLight} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      <span>{title}</span>
    </div>
  )
}
