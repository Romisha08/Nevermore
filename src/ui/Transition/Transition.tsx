import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

export interface TransitionProps {
  children: ReactNode
  className?: string
  duration?: number
}

export function Transition({ children, className = '', duration = 0.4 }: TransitionProps) {
  const reduceMotion = useReducedMotion()

  const variants = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        className={className || undefined}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{
          duration,
          ease: reduceMotion ? 'linear' : 'easeOut',
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
