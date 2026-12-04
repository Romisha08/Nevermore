import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

import type { RealmTransitionProps } from '@core/realm/types'

import { ATH_INK as I } from '../content/palette'
import { CoverBack, CoverFront, PageFace } from './entrance/CoverArt'

export const BOOK_OPENS_MS = 2300
export const BOOK_OPENS_STILL_MS = 400

/** Beats in seconds (design §5.2, visual direction update). */
const T = { cover: 0.45, coverLen: 0.8, pages: [0.95, 1.1, 1.25], pageLen: 0.55, light: 1.2, zoom: 1.6 }
const TOTAL = BOOK_OPENS_MS / 1000

/** A leaf hinged on the spine (its left edge), with a face for each side. */
function Leaf({ front, back, delay, duration, still, to, lift }: { front: ReactNode; back: ReactNode; delay: number; duration: number; still: boolean; to: number; lift: readonly [number, number] }) {
  return (
    <motion.div
      className="absolute inset-y-0 left-1/2 w-1/2"
      style={{ transformOrigin: '0% 50%', transformStyle: 'preserve-3d' }}
      // A hair's lift keeps the stack in order: closed, the cover is on top; open, the last page is.
      initial={{ rotateY: still ? to : 0, z: still ? lift[1] : lift[0] }}
      animate={{ rotateY: to, z: lift[1] }}
      transition={{ duration: still ? 0 : duration, delay: still ? 0 : delay, ease: 'easeInOut' }}
    >
      <div className="absolute inset-0 overflow-hidden rounded-r-md" style={{ backfaceVisibility: 'hidden' }}>
        {front}
      </div>
      <div className="absolute inset-0 overflow-hidden rounded-l-md" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
        {back}
      </div>
    </motion.div>
  )
}

/**
 * "The book opens" (design §5.2, enhanced): a large antique book with a
 * leather cover, embossed gold and ornate corners floats toward the viewer,
 * its cover swings open, three pages flip, warm light rises from the pages,
 * and the view travels through the open book into the library. 2.3 s in all.
 * The cover and page turns are one-off flat panels. Still: a 0.4 s fade with
 * the book shown open. Transform and opacity only.
 */
export function BookOpens({ still, onDone }: RealmTransitionProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, still ? BOOK_OPENS_STILL_MS : BOOK_OPENS_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [still, onDone])

  const zoomAt = T.zoom / TOTAL
  return (
    <div data-book-opens={still ? 'still' : 'moving'} className="absolute inset-0 overflow-hidden" style={{ perspective: 1400 }}>
      <motion.div className="absolute inset-0 bg-night-deep" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={still ? { duration: BOOK_OPENS_STILL_MS / 1000 } : { duration: 0.6, delay: 1.7 }} />
      <motion.div
        data-entrance-book=""
        className="absolute left-1/2 top-1/2 h-[58vmin] w-[83vmin] -translate-x-1/2 -translate-y-1/2"
        style={{ transformStyle: 'preserve-3d' }}
        initial={still ? { opacity: 1 } : { opacity: 0, scale: 0.42, x: '-25%', y: '8%', rotateX: 22 }}
        animate={
          still
            ? { opacity: 0 }
            : { opacity: [0, 1, 1, 1, 0], scale: [0.42, 0.7, 0.72, 0.8, 2.8], x: ['-25%', '-25%', '0%', '0%', '0%'], y: ['8%', '0%', '0%', '0%', '0%'], rotateX: [22, 14, 8, 4, 0] }
        }
        transition={still ? { duration: BOOK_OPENS_STILL_MS / 1000 } : { duration: TOTAL, times: [0, 0.2, 0.5, zoomAt, 1], ease: 'easeInOut' }}
      >
        {/* The shadow it casts */}
        <div className="absolute -bottom-[8%] left-[8%] right-[8%] h-[10%] rounded-full" style={{ background: I.night, opacity: 0.6 }} />
        {/* The page block on the right, with its edges showing the book's thickness */}
        <div className="absolute inset-y-0 left-1/2 w-1/2 overflow-hidden rounded-r-md">
          <PageFace seed={0} />
          <div className="absolute inset-y-0 right-0 w-[4%]" style={{ background: `repeating-linear-gradient(90deg, ${I.paperMid} 0 2px, ${I.paperDark} 2px 3px)` }} />
        </div>
        <div className="absolute -bottom-[3%] left-1/2 h-[3%] w-1/2 rounded-b-md" style={{ background: `repeating-linear-gradient(0deg, ${I.paperMid} 0 2px, ${I.paperDark} 2px 3px)` }} />
        {/* Light rising from the pages */}
        <motion.div
          data-entrance-light=""
          className="absolute -inset-[20%] rounded-full"
          style={{ background: `radial-gradient(closest-side, ${I.glow}, ${I.sigil} 45%, transparent)` }}
          initial={{ opacity: still ? 0.5 : 0, scale: 0.6 }}
          animate={{ opacity: still ? 0 : [0, 0, 0.9, 1], scale: still ? 1 : [0.6, 0.6, 1.1, 1.4] }}
          transition={still ? { duration: BOOK_OPENS_STILL_MS / 1000 } : { duration: TOTAL, times: [0, T.light / TOTAL, (T.light + 0.6) / TOTAL, 1] }}
        />
        {T.pages.map((d, i) => (
          // Later pages settle a degree higher, so each lands on top of the one before.
          <Leaf key={`page-${String(i)}`} front={<PageFace seed={i + 1} />} back={<PageFace seed={i + 4} />} delay={d} duration={T.pageLen} still={still} to={-178 + i} lift={[3 - i, 1.5 + i]} />
        ))}
        <Leaf front={<CoverFront />} back={<CoverBack />} delay={T.cover} duration={T.coverLen} still={still} to={-179.5} lift={[4.5, 0.5]} />
      </motion.div>
    </div>
  )
}
