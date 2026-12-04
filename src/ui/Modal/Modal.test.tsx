import type { HTMLAttributes, ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({ playSfx: vi.fn() }),
}))

// Mock Framer Motion to avoid animation complexity in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  useReducedMotion: () => false,
}))

import { Modal } from './Modal'

describe('Modal', () => {
  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        <p>Hidden content</p>
      </Modal>,
    )
    expect(screen.queryByText('Hidden content')).not.toBeInTheDocument()
  })

  it('renders children when isOpen is true', () => {
    render(
      <Modal isOpen onClose={() => {}}>
        <p>Visible content</p>
      </Modal>,
    )
    expect(screen.getByText('Visible content')).toBeInTheDocument()
  })

  it('renders the title when provided', () => {
    render(
      <Modal isOpen onClose={() => {}} title="A Mysterious Door">
        <p>Content</p>
      </Modal>,
    )
    expect(screen.getByText('A Mysterious Door')).toBeInTheDocument()
  })

  it('calls onClose when Escape key is pressed', async () => {
    const handleClose = vi.fn()
    render(
      <Modal isOpen onClose={handleClose} playSfxOnClose={false}>
        <p>Content</p>
      </Modal>,
    )
    await userEvent.keyboard('{Escape}')
    expect(handleClose).toHaveBeenCalledOnce()
  })

  it('has role="dialog" and aria-modal="true"', () => {
    render(
      <Modal isOpen onClose={() => {}}>
        <p>Content</p>
      </Modal>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })
})
