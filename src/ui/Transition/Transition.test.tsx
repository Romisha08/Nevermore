import type { HTMLAttributes, ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) => (
      <div data-testid="motion-div" {...props}>
        {children}
      </div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  useReducedMotion: () => false,
}))

import { Transition } from './Transition'

describe('Transition', () => {
  it('renders children', () => {
    render(
      <Transition>
        <p>Hello from Nevermore</p>
      </Transition>,
    )
    expect(screen.getByText('Hello from Nevermore')).toBeInTheDocument()
  })

  it('wraps content in a motion.div', () => {
    render(
      <Transition>
        <span>Content</span>
      </Transition>,
    )
    expect(screen.getByTestId('motion-div')).toBeInTheDocument()
  })
})
